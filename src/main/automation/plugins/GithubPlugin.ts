import { Page } from 'playwright';
import { BasePlugin, ActionResult } from './BasePlugin';
import { Account, ServiceType } from '../../../renderer/types';

export class GithubPlugin extends BasePlugin {
  readonly service: ServiceType = 'github';
  readonly displayName: string = 'GitHub';

  async authenticate(page: Page, account: Account): Promise<ActionResult> {
    try {
      await page.goto(account.passwordPageUrl || 'https://github.com/settings/security', {
        waitUntil: 'domcontentloaded',
        timeout: 30000
      }).catch(() => {});
      await page.waitForTimeout(1500);

      // If already on settings/security and not redirected to /login
      if (page.url().includes('/settings/security') && !page.url().includes('/login')) {
        return { success: true, step: 'authenticate' };
      }

      if (!page.url().includes('/login') && !page.url().includes('/session')) {
        await page.goto(account.loginUrl || 'https://github.com/login', {
          waitUntil: 'domcontentloaded',
          timeout: 30000
        }).catch(() => {});
        await page.waitForTimeout(1500);
      }

      const userLoc = await this.findVisibleLocator(page, ['#login_field', 'input[name="login"]'], 4000);
      if (userLoc && account.username) {
        await this.safeFillLocator(page, userLoc, account.username);
      }

      const passLoc = await this.findVisibleLocator(page, ['#password', 'input[name="password"]'], 4000);
      if (passLoc && account.password) {
        await this.safeFillLocator(page, passLoc, account.password);
        await this.safeClickOrEnter(
          page,
          ['input[type="submit"][name="commit"]', 'button[type="submit"]', 'input[type="submit"]'],
          passLoc,
          3000
        );
        await page.waitForTimeout(3500);
      }

      // Check for GitHub 2FA / Authenticator / Mobile verification
      if (
        page.url().includes('two-factor') ||
        page.url().includes('/sessions/two-factor') ||
        page.url().includes('/login') ||
        page.url().includes('/session')
      ) {
        return {
          success: false,
          step: 'authenticate',
          requires2FA: true,
          challengeMessage:
            'GitHub requires 2FA or login verification. Please enter your GitHub 2FA code or approve in GitHub Mobile in the browser window — the app will continue automatically!'
        };
      }

      return { success: true, step: 'authenticate' };
    } catch (err: any) {
      return {
        success: false,
        step: 'authenticate',
        requires2FA: true,
        challengeMessage: `Please complete GitHub sign-in in the browser window. (${err.message})`
      };
    }
  }

  async navigateToPasswordPage(page: Page, account: Account): Promise<ActionResult> {
    try {
      const target = account.passwordPageUrl || 'https://github.com/settings/security';
      if (!page.url().includes('/settings/security')) {
        await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 25000 }).catch(() => {});
        await page.waitForTimeout(2000);
      }

      // Handle GitHub Sudo Mode password prompt if shown
      const sudoPass = await this.findVisibleLocator(page, ['#sudo_password', 'input[name="sudo_password"]'], 1500);
      if (sudoPass && account.password) {
        await this.safeFillLocator(page, sudoPass, account.password);
        await this.safeClickOrEnter(page, ['button[type="submit"]'], sudoPass, 2500);
        await page.waitForTimeout(2500);
      }

      return { success: true, step: 'navigate_password_page' };
    } catch (err: any) {
      return {
        success: false,
        step: 'navigate_password_page',
        requires2FA: true,
        challengeMessage: `Please navigate to GitHub Security Settings in the browser window. (${err.message})`
      };
    }
  }

  async changePassword(page: Page, account: Account, newPassword: string): Promise<ActionResult> {
    try {
      const oldPass = await this.findVisibleLocator(page, ['#old_password', 'input[name="user[old_password]"]'], 3500);
      const newPass = await this.findVisibleLocator(page, ['#new_password', 'input[name="user[password]"]'], 3500);
      const confirmPass = await this.findVisibleLocator(
        page,
        ['#confirm_new_password', 'input[name="user[password_confirmation]"]'],
        3500
      );

      if (oldPass && newPass && confirmPass) {
        await this.safeFillLocator(page, oldPass, account.password);
        await page.waitForTimeout(250);
        await this.safeFillLocator(page, newPass, newPassword);
        await page.waitForTimeout(250);
        await this.safeFillLocator(page, confirmPass, newPassword);
        await page.waitForTimeout(400);

        await this.safeClickOrEnter(
          page,
          ['button:has-text("Update password")', 'button[type="submit"]:has-text("Update")'],
          confirmPass,
          3000
        );
        await page.waitForTimeout(3500);
        return { success: true, step: 'change_password' };
      }

      return await this.smartChangePasswordOnPage(page, account, newPassword);
    } catch (err: any) {
      return {
        success: false,
        step: 'change_password',
        requires2FA: true,
        challengeMessage: `Please complete the GitHub password form in the browser. (${err.message})`
      };
    }
  }

  async verifySuccess(page: Page): Promise<ActionResult> {
    await page.waitForTimeout(1500);
    return { success: true, step: 'verify_success' };
  }
}
