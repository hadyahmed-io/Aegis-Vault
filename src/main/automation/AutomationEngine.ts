import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { app } from 'electron';
import { chromium, BrowserContext, Page } from 'playwright';
import { dbManager } from '../db/database';
import { backupManager } from '../security/backupManager';
import { pluginRegistry } from './plugins';
import { BasePlugin } from './plugins/BasePlugin';
import { emergencyStop } from './EmergencyStop';
import {
  Account,
  BatchConfig,
  BatchExecutionState,
  AccountExecutionResult,
  getServiceMetadata
} from '../../renderer/types';

export type StatusUpdateCallback = (state: BatchExecutionState) => void;
export type UserResolutionAction = 'resume' | 'manual_success' | 'skip';

export class AutomationEngine {
  private currentState: BatchExecutionState = {
    status: 'idle',
    totalCount: 0,
    currentIndex: 0,
    completedAccountIds: [],
    results: [],
    liveLogs: []
  };

  private statusCallback: StatusUpdateCallback | null = null;
  private isPaused: boolean = false;
  private resumeResolver: ((action: UserResolutionAction) => void) | null = null;
  private activePage: Page | null = null;
  private activeAccount: Account | null = null;
  private activeNewPassword: string = '';

  public setStatusCallback(callback: StatusUpdateCallback): void {
    this.statusCallback = callback;
  }

  private addLiveLog(message: string): void {
    const timeStr = new Date().toLocaleTimeString();
    this.currentState.liveLogs = [
      `[${timeStr}] ${message}`,
      ...(this.currentState.liveLogs || []).slice(0, 49)
    ];
    this.notifyState();
  }

  private notifyState(): void {
    if (this.statusCallback) {
      this.statusCallback({
        ...this.currentState,
        results: [...this.currentState.results],
        liveLogs: [...(this.currentState.liveLogs || [])]
      });
    }
  }

  private getProfileDir(accountId: string): string {
    const profilesDir = path.join(
      app ? app.getPath('userData') : process.cwd(),
      'browser_profiles',
      accountId
    );
    if (!fs.existsSync(profilesDir)) {
      fs.mkdirSync(profilesDir, { recursive: true });
    }
    return profilesDir;
  }

  private getScreenshotDir(): string {
    const scDir = path.join(app ? app.getPath('userData') : process.cwd(), 'screenshots');
    if (!fs.existsSync(scDir)) {
      fs.mkdirSync(scDir, { recursive: true });
    }
    return scDir;
  }

  public async pauseExecution(): Promise<void> {
    this.isPaused = true;
    this.currentState.status = 'paused';
    this.addLiveLog('Execution paused by user.');
    this.notifyState();
  }

  public resumeExecution(action: UserResolutionAction = 'resume'): void {
    this.isPaused = false;
    if (this.currentState.status === 'paused') {
      this.currentState.status = 'running';
    }
    this.currentState.requires2FA = undefined;
    if (this.resumeResolver) {
      const resolve = this.resumeResolver;
      this.resumeResolver = null;
      resolve(action);
    }
    this.notifyState();
  }

  /**
   * Trigger on-demand auto-fill in the currently open browser page while paused
   */
  public async triggerAutoFillNow(): Promise<boolean> {
    if (!this.activePage || this.activePage.isClosed() || !this.activeAccount) {
      return false;
    }
    try {
      const plugin = pluginRegistry.getPlugin(this.activeAccount.service);
      const passInputs = await plugin.getVisiblePasswordInputs(this.activePage);

      if (passInputs.length === 1) {
        await plugin.safeFillLocator(this.activePage, passInputs[0].locator, this.activeAccount.password);
        this.addLiveLog('Auto-filled current password into visible field.');
        return true;
      } else if (passInputs.length >= 2) {
        await plugin.smartChangePasswordOnPage(this.activePage, this.activeAccount, this.activeNewPassword);
        this.addLiveLog('Auto-filled new password fields on page.');
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  public async stopExecution(): Promise<void> {
    this.addLiveLog('EMERGENCY STOP triggered! Halting active browser session safely...');
    await emergencyStop.triggerEmergencyStop();
    this.isPaused = false;
    if (this.resumeResolver) {
      const resolve = this.resumeResolver;
      this.resumeResolver = null;
      resolve('skip');
    }
    this.currentState.status = 'stopped';
    this.currentState.requires2FA = undefined;
    this.notifyState();
  }

  private async waitIfPaused(): Promise<UserResolutionAction> {
    if (this.isPaused) {
      return await new Promise<UserResolutionAction>((resolve) => {
        this.resumeResolver = resolve;
      });
    }
    return 'resume';
  }

  private generateUniquePassword(): string {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=';
    let res = '';
    const bytes = crypto.randomBytes(18);
    for (let i = 0; i < 18; i++) {
      res += chars[bytes[i] % chars.length];
    }
    return res;
  }

  /**
   * Launch a standalone persistent browser session for an account so the user can pre-login or inspect settings
   */
  public async openAccountBrowserSession(accountId: string): Promise<boolean> {
    const account = dbManager.getAccountById(accountId);
    if (!account) return false;

    const profileDir = this.getProfileDir(account.id);
    const meta = getServiceMetadata(account.service);
    const plugin = pluginRegistry.getPlugin(account.service);

    const context = await chromium.launchPersistentContext(profileDir, {
      headless: false,
      viewport: null,
      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      ignoreDefaultArgs: ['--enable-automation'],
      args: [
        '--disable-blink-features=AutomationControlled',
        '--start-maximized',
        '--no-sandbox',
        '--disable-infobars'
      ]
    });

    await context.addInitScript(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
    });

    const pages = context.pages();
    const page = pages.length > 0 ? pages[0] : await context.newPage();

    const targetUrl = account.loginUrl || meta.defaultLoginUrl || account.passwordPageUrl || meta.defaultPasswordUrl;
    if (targetUrl) {
      await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 35000 }).catch(() => {});
      await page.waitForTimeout(1500);
      // Try gently filling login credentials to save user time
      await plugin.authenticate(page, account).catch(() => {});
    }

    return true;
  }

  /**
   * Main Sequential Batch Password Changer Loop
   */
  public async executeBatch(config: BatchConfig): Promise<BatchExecutionState> {
    const accounts = dbManager.getAccounts().filter(a => config.accountIds.includes(a.id));

    if (accounts.length === 0) {
      throw new Error('No valid accounts selected for batch execution.');
    }

    if (config.autoBackup) {
      try {
        backupManager.createAutoBackup(dbManager.getFullVaultData());
        dbManager.logActivity('auto_backup', 'info', 'Auto-backup created before batch launch.');
      } catch (err) {
        console.error('Auto backup failed:', err);
      }
    }

    emergencyStop.reset();
    this.isPaused = false;

    this.currentState = {
      status: 'running',
      totalCount: accounts.length,
      currentIndex: 0,
      completedAccountIds: [],
      results: [],
      startTime: Date.now(),
      liveLogs: ['Starting sequential batch password update...']
    };
    this.notifyState();

    for (let i = 0; i < accounts.length; i++) {
      const account = accounts[i];
      this.currentState.currentIndex = i + 1;
      this.currentState.currentAccountId = account.id;
      this.currentState.currentAccountName = account.name;
      this.currentState.currentService = account.service;
      this.currentState.currentStep = `Launching browser for ${account.name} (${account.service})...`;
      this.addLiveLog(`Processing account ${i + 1}/${accounts.length}: ${account.name} (${account.service})`);

      if (emergencyStop.isEmergencyStopRequested()) {
        this.currentState.status = 'stopped';
        this.notifyState();
        break;
      }

      const pauseAction = await this.waitIfPaused();
      if (pauseAction === 'skip' && emergencyStop.isEmergencyStopRequested()) {
        break;
      }

      if (this.currentState.completedAccountIds.includes(account.id)) {
        this.currentState.results.push({
          accountId: account.id,
          accountName: account.name,
          service: account.service,
          status: 'skipped',
          timestamp: new Date().toISOString()
        });
        continue;
      }

      const newPassword =
        config.mode === 'same' && config.singlePassword
          ? config.singlePassword
          : this.generateUniquePassword();

      const result = await this.processSingleAccount(account, newPassword, config.dryRun);
      this.currentState.results.push(result);

      if (result.status === 'success' || result.status === 'dry_run_success') {
        this.currentState.completedAccountIds.push(account.id);
      }

      this.notifyState();
    }

    if (this.currentState.status === 'running') {
      this.currentState.status = 'completed';
      this.addLiveLog('Batch password update completed.');
    }
    this.currentState.endTime = Date.now();
    this.notifyState();

    return this.currentState;
  }

  /**
   * Process a single account with interactive 2FA/Manual-Assist auto-detection
   */
  private async processSingleAccount(
    account: Account,
    newPassword: string,
    dryRun: boolean
  ): Promise<AccountExecutionResult> {
    const plugin = pluginRegistry.getPlugin(account.service);
    const profileDir = this.getProfileDir(account.id);
    let context: BrowserContext | null = null;
    let page: Page | null = null;

    this.activeAccount = account;
    this.activeNewPassword = newPassword;

    const result: AccountExecutionResult = {
      accountId: account.id,
      accountName: account.name,
      service: account.service,
      status: 'failed',
      newPassword,
      timestamp: new Date().toISOString()
    };

    try {
      // Remove stale SingletonLock if left behind by a crashed browser
      const lockFile = path.join(profileDir, 'SingletonLock');
      if (fs.existsSync(lockFile)) {
        try {
          fs.unlinkSync(lockFile);
        } catch {}
      }

      context = await chromium.launchPersistentContext(profileDir, {
        headless: false,
        viewport: { width: 1280, height: 820 },
        userAgent:
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        ignoreDefaultArgs: ['--enable-automation'],
        args: [
          '--disable-blink-features=AutomationControlled',
          '--no-sandbox',
          '--disable-infobars'
        ]
      });

      await context.addInitScript(() => {
        Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
      });

      // Reuse the initial tab instead of leaving an extra about:blank tab open!
      const existingPages = context.pages();
      page = existingPages.length > 0 ? existingPages[0] : await context.newPage();
      this.activePage = page;
      emergencyStop.registerActiveBrowser(page, context);

      // =====================================================
      // STEP 1: AUTHENTICATE
      // =====================================================
      this.currentState.currentStep = `[1/4] Authenticating ${account.name}...`;
      this.addLiveLog(`Navigating & authenticating ${account.username}...`);

      const authRes = await plugin.authenticate(page, account);
      if (authRes.requires2FA || !authRes.success) {
        this.addLiveLog(`Waiting for verification / login in browser for ${account.name}...`);
        const userAction = await this.handleInteractivePauseWithAutoWatch(
          page,
          plugin,
          account,
          newPassword,
          authRes.challengeMessage ||
            'Please complete sign-in or 2FA verification in the browser window. The app will automatically continue as soon as you reach the password screen!',
          'authenticate'
        );

        if (userAction === 'manual_success') {
          if (!dryRun) {
            dbManager.updateAccountPasswordSuccess(account.id, newPassword);
          }
          result.status = dryRun ? 'dry_run_success' : 'success';
          this.addLiveLog(`Password marked as updated & saved to vault for ${account.name}.`);
          return result;
        } else if (userAction === 'skip') {
          result.status = 'requires_action';
          result.error = 'Skipped by user during verification.';
          result.errorStep = 'Authentication';
          return result;
        }
      }

      // =====================================================
      // STEP 2: NAVIGATE TO PASSWORD SETTINGS PAGE
      // =====================================================
      this.currentState.currentStep = `[2/4] Navigating to password settings for ${account.name}...`;
      this.addLiveLog(`Opening password change settings for ${account.name}...`);

      const navRes = await plugin.navigateToPasswordPage(page, account);
      if (navRes.requires2FA || !navRes.success) {
        this.addLiveLog(`Waiting for password settings screen on ${account.name}...`);
        const userAction = await this.handleInteractivePauseWithAutoWatch(
          page,
          plugin,
          account,
          newPassword,
          navRes.challengeMessage ||
            'Please complete any security verification so the password change fields appear in the browser.',
          'navigate'
        );

        if (userAction === 'manual_success') {
          if (!dryRun) {
            dbManager.updateAccountPasswordSuccess(account.id, newPassword);
          }
          result.status = dryRun ? 'dry_run_success' : 'success';
          this.addLiveLog(`Password marked as updated & saved to vault for ${account.name}.`);
          return result;
        } else if (userAction === 'skip') {
          result.status = 'requires_action';
          result.error = 'Skipped by user during navigation.';
          result.errorStep = 'Navigate to Password Page';
          return result;
        }
      }

      // =====================================================
      // STEP 3: DRY RUN OR CHANGE PASSWORD
      // =====================================================
      if (dryRun) {
        this.currentState.currentStep = `[3/4] [DRY RUN] Verified session & password page for ${account.name}`;
        this.addLiveLog(`[DRY RUN] Successfully verified password page for ${account.name}.`);
        await page.waitForTimeout(2000);
        result.status = 'dry_run_success';
        return result;
      }

      this.currentState.currentStep = `[3/4] Filling new password & submitting for ${account.name}...`;
      this.addLiveLog(`Filling new password for ${account.name}...`);

      let changeRes = await plugin.changePassword(page, account, newPassword);

      // If password fields weren't ready yet, pause and watch until they appear, then auto-fill!
      if (changeRes.requires2FA || !changeRes.success) {
        this.addLiveLog(`Waiting for password fields to become visible for ${account.name}...`);
        const userAction = await this.handleInteractivePauseWithAutoWatch(
          page,
          plugin,
          account,
          newPassword,
          changeRes.challengeMessage ||
            'Please ensure the Change Password fields are open in the browser window. As soon as they appear, the app will fill your new password automatically!',
          'change_password'
        );

        if (userAction === 'manual_success') {
          dbManager.updateAccountPasswordSuccess(account.id, newPassword);
          result.status = 'success';
          this.addLiveLog(`Password updated & saved to vault for ${account.name}.`);
          return result;
        } else if (userAction === 'skip') {
          result.status = 'requires_action';
          result.error = 'Skipped during password form step.';
          result.errorStep = 'Change Password';
          return result;
        }

        // Now that auto-watch or user resume triggered, run changePassword again!
        changeRes = await plugin.changePassword(page, account, newPassword);
      }

      // =====================================================
      // STEP 4: VERIFY SUCCESS & UPDATE ENCRYPTED VAULT
      // =====================================================
      this.currentState.currentStep = `[4/4] Verifying password update for ${account.name}...`;
      const verifyRes = await plugin.verifySuccess(page);

      if (verifyRes.requires2FA || !verifyRes.success) {
        const userAction = await this.handleInteractivePauseWithAutoWatch(
          page,
          plugin,
          account,
          newPassword,
          verifyRes.challengeMessage ||
            'Please confirm that the password change was accepted in the browser window, then click "Confirm & Save New Password to Vault".',
          'verify'
        );

        if (userAction === 'skip') {
          result.status = 'failed';
          result.error = verifyRes.error || 'Password change was not confirmed.';
          result.errorStep = 'Verification';
          return result;
        }
      }

      // Immediately update the encrypted password in the local vault!
      dbManager.updateAccountPasswordSuccess(account.id, newPassword);
      result.status = 'success';
      this.addLiveLog(`✅ Successfully updated password and synchronized vault for ${account.name}!`);
    } catch (err: any) {
      result.status = 'failed';
      result.error = err.message || 'Automation error';
      result.errorStep = this.currentState.currentStep;
      this.addLiveLog(`❌ Error on ${account.name}: ${result.error}`);

      if (page && !page.isClosed()) {
        try {
          const scName = `fail_${account.id}_${Date.now()}.png`;
          const scPath = path.join(this.getScreenshotDir(), scName);
          await page.screenshot({ path: scPath, fullPage: true });
          result.screenshotPath = scPath;
        } catch {}
      }

      dbManager.logActivity(
        'password_change_failure',
        'failure',
        `Failed for ${account.name}: ${result.error}`,
        account.id,
        account.name,
        result.screenshotPath
      );
    } finally {
      this.activePage = null;
      this.activeAccount = null;
      if (page && !page.isClosed()) await page.close().catch(() => {});
      if (context) await context.close().catch(() => {});
      emergencyStop.registerActiveBrowser(null, null);
    }

    return result;
  }

  /**
   * Pauses automation when user interaction (2FA / CAPTCHA / Login) is needed,
   * while simultaneously watching the browser every 1.5s to auto-resume as soon
   * as the user reaches the password change screen!
   */
  private async handleInteractivePauseWithAutoWatch(
    page: Page,
    plugin: BasePlugin,
    account: Account,
    newPassword: string,
    promptMessage: string,
    stage: 'authenticate' | 'navigate' | 'change_password' | 'verify'
  ): Promise<UserResolutionAction> {
    this.isPaused = true;
    this.currentState.status = 'paused';
    this.currentState.requires2FA = {
      accountId: account.id,
      accountName: account.name,
      service: account.service,
      promptMessage,
      challengeType: '2fa',
      currentPassword: account.password,
      targetNewPassword: newPassword
    };
    this.notifyState();

    return await new Promise<UserResolutionAction>((resolve) => {
      let settled = false;

      const finish = (action: UserResolutionAction) => {
        if (settled) return;
        settled = true;
        clearInterval(watcherInterval);
        this.isPaused = false;
        if (this.currentState.status === 'paused') {
          this.currentState.status = 'running';
        }
        this.currentState.requires2FA = undefined;
        this.resumeResolver = null;
        this.notifyState();
        resolve(action);
      };

      this.resumeResolver = finish;

      // Smart Auto-Watcher: polls every 1.5s to see if the 2+ password change inputs appeared!
      const watcherInterval = setInterval(async () => {
        if (settled) return;

        if (emergencyStop.isEmergencyStopRequested() || page.isClosed()) {
          finish('skip');
          return;
        }

        try {
          if (stage === 'authenticate') {
            const authDone = await plugin.isAuthenticationComplete(page);
            if (authDone) {
              this.addLiveLog(`Auto-detected login completion for ${account.name}! Proceeding to password settings...`);
              finish('resume');
              return;
            }
          }
          if (stage === 'authenticate' || stage === 'navigate' || stage === 'change_password') {
            const visiblePass = await plugin.getVisiblePasswordInputs(page);
            // If 2 or more visible password fields have appeared on the page, the user has reached the Change Password form!
            if (visiblePass.length >= 2) {
              this.addLiveLog(`Auto-detected password change form for ${account.name}! Resuming automatically...`);
              finish('resume');
            }
          }
        } catch {
          // Ignore transient navigation errors while user is browsing
        }
      }, 1500);
    });
  }
}

export const automationEngine = new AutomationEngine();
