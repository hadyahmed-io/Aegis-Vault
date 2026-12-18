import { Page } from 'playwright';
import { BasePlugin, ActionResult } from './BasePlugin';
import { Account, ServiceType } from '../../../renderer/types';

export class SteamPlugin extends BasePlugin {
  readonly service: ServiceType = 'steam';
  readonly displayName: string = 'Steam';

  /**
   * Check if user is logged into Steam
   */
  public override async isAuthenticationComplete(page: Page): Promise<boolean> {
    if (page.isClosed()) return false;
    try {
      const loggedInEl = await this.findVisibleLocator(
        page,
        ['#account_pulldown', '.user_avatar', 'a.user_avatar', '#header_wallet_balance'],
        600,
        false
      );
      if (loggedInEl) return true;

      const passInputs = await this.getVisiblePasswordInputs(page);
      if (passInputs.length >= 2) return true;

      const url = page.url().toLowerCase();
      if (url.includes('helpchangepassword') && !url.includes('/login')) {
        return true;
      }
    } catch {}
    return false;
  }

  async authenticate(page: Page, account: Account): Promise<ActionResult> {
    try {
      // Navigate to Steam login (or directly to HelpChangePassword which prompts Steam login without store search header)
      const targetUrl = account.loginUrl || 'https://store.steampowered.com/login/';
      await page.goto(targetUrl, {
        waitUntil: 'domcontentloaded',
        timeout: 35000
      }).catch(() => {});

      // Wait for Steam's React login component (div[data-featuretarget="login"]) to hydrate
      await page.waitForTimeout(2500);

      // Check if already logged in
      if (await this.isAuthenticationComplete(page)) {
        return { success: true, step: 'authenticate' };
      }

      // Strictly scope the username input to Steam's login form — NEVER match #store_nav_search_term!
      const steamUsernameSelectors = [
        'div[data-featuretarget="login"] form input[type="text"]',
        'div[data-featuretarget="login"] input[type="text"]',
        'form:has(input[type="password"]) input[type="text"]:not(#store_nav_search_term):not([name="term"])',
        'input#input_username'
      ];

      const userLoc = await this.findVisibleLocator(page, steamUsernameSelectors, 8000, true);
      if (userLoc && account.username) {
        await this.safeFillLocator(page, userLoc, account.username);
        await page.waitForTimeout(300);
      }

      const steamPassSelectors = [
        'div[data-featuretarget="login"] form input[type="password"]',
        'div[data-featuretarget="login"] input[type="password"]',
        'form:has(input[type="password"]) input[type="password"]',
        'input#input_password'
      ];

      const passLoc = await this.findVisibleLocator(page, steamPassSelectors, 5000, true);
      if (passLoc && account.password) {
        await this.safeFillLocator(page, passLoc, account.password);
        await page.waitForTimeout(400);

        const signInBtnSelectors = [
          'div[data-featuretarget="login"] button[type="submit"]',
          'form:has(input[type="password"]) button[type="submit"]',
          'button#login_btn_signin'
        ];
        await this.safeClickOrEnter(page, signInBtnSelectors, passLoc, 3000);
        await page.waitForTimeout(4000);
      }

      if (await this.isAuthenticationComplete(page)) {
        return { success: true, step: 'authenticate' };
      }

      return {
        success: false,
        step: 'authenticate',
        requires2FA: true,
        challengeMessage:
          'Steam Guard verification required (or check that you entered your Steam Account Name, not email). Approve in your Steam Mobile App or enter your Steam Guard code in the browser — the app will continue automatically as soon as you are signed in!'
      };
    } catch (err: any) {
      return {
        success: false,
        step: 'authenticate',
        requires2FA: true,
        challengeMessage: `Please complete Steam login in the browser window. (${err.message})`
      };
    }
  }

  async navigateToPasswordPage(page: Page, account: Account): Promise<ActionResult> {
    try {
      const targetUrl =
        account.passwordPageUrl || 'https://help.steampowered.com/en/wizard/HelpChangePassword?redir=store/account/';
      await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(2500);

      // Check if the 2 new password fields (#password_reset, #password_reset_confirm) are already visible
      let passInputs = await this.getVisiblePasswordInputs(page);
      if (passInputs.length >= 2) {
        return { success: true, step: 'navigate_password_page' };
      }

      // Click "Change my password" wizard button if visible on the Steam Help page
      const changePassWizardBtn = await this.findVisibleLocator(
        page,
        [
          'a.help_wizard_button:has-text("Change my password")',
          'a.help_wizard_button:has-text("تغيير كلمة المرور")',
          'a[href*="HelpChangePassword"]'
        ],
        2500,
        false
      );
      if (changePassWizardBtn) {
        await changePassWizardBtn.click().catch(() => {});
        await page.waitForTimeout(2500);
      }

      passInputs = await this.getVisiblePasswordInputs(page);
      if (passInputs.length >= 2) {
        return { success: true, step: 'navigate_password_page' };
      }

      return {
        success: false,
        step: 'navigate_password_page',
        requires2FA: true,
        challengeMessage:
          'Steam Help Wizard requires a verification step (e.g. clicking "Email an account verification code" or approving in Steam Mobile App) before showing the New Password fields. Complete that step in the browser — as soon as the 2 password fields appear, the app will fill your new password automatically!'
      };
    } catch (err: any) {
      return {
        success: false,
        step: 'navigate_password_page',
        requires2FA: true,
        challengeMessage: `Please navigate to the Steam password form in the browser. (${err.message})`
      };
    }
  }

  async changePassword(page: Page, account: Account, newPassword: string): Promise<ActionResult> {
    try {
      // Check for Steam's specific #password_reset and #password_reset_confirm fields first
      const reset1 = await this.findVisibleLocator(page, ['#password_reset', 'input[name="password"]'], 3000, true);
      const reset2 = await this.findVisibleLocator(
        page,
        ['#password_reset_confirm', 'input[name="password_confirm"]'],
        3000,
        true
      );

      if (reset1 && reset2) {
        await this.safeFillLocator(page, reset1, newPassword);
        await page.waitForTimeout(300);
        await this.safeFillLocator(page, reset2, newPassword);
        await page.waitForTimeout(500);

        await this.safeClickOrEnter(
          page,
          [
            'input[type="submit"][value*="Change Password" i]',
            'button:has-text("Change Password")',
            'input[type="submit"]',
            'button[type="submit"]'
          ],
          reset2,
          3000
        );
        await page.waitForTimeout(4000);
        return { success: true, step: 'change_password' };
      }

      return await this.smartChangePasswordOnPage(page, account, newPassword);
    } catch (err: any) {
      return {
        success: false,
        step: 'change_password',
        requires2FA: true,
        challengeMessage: `Please complete the Steam password change form in the browser. (${err.message})`
      };
    }
  }

  async verifySuccess(page: Page): Promise<ActionResult> {
    await page.waitForTimeout(2000);
    return { success: true, step: 'verify_success' };
  }
}
