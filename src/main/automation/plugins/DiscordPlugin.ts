import { Page } from 'playwright';
import { BasePlugin, ActionResult } from './BasePlugin';
import { Account, ServiceType } from '../../../renderer/types';

export class DiscordPlugin extends BasePlugin {
  readonly service: ServiceType = 'discord';
  readonly displayName: string = 'Discord';

  async authenticate(page: Page, account: Account): Promise<ActionResult> {
    try {
      await page.goto(account.loginUrl || 'https://discord.com/login', {
        waitUntil: 'domcontentloaded',
        timeout: 35000
      }).catch(() => {});
      await page.waitForTimeout(2500);

      if (page.url().includes('/channels/')) {
        return { success: true, step: 'authenticate' };
      }

      const emailLoc = await this.findVisibleLocator(
        page,
        ['input[name="email"]', 'input[aria-label*="Email" i]'],
        4500
      );
      if (emailLoc && account.username) {
        await this.safeFillLocator(page, emailLoc, account.username);
      }

      const passLoc = await this.findVisibleLocator(
        page,
        ['input[name="password"]', 'input[type="password"]'],
        4500
      );
      if (passLoc && account.password) {
        await this.safeFillLocator(page, passLoc, account.password);
        await this.safeClickOrEnter(page, ['button[type="submit"]'], passLoc, 3000);
        await page.waitForTimeout(4500);
      }

      if (page.url().includes('/channels/')) {
        return { success: true, step: 'authenticate' };
      }

      return {
        success: false,
        step: 'authenticate',
        requires2FA: true,
        challengeMessage:
          'Discord requires CAPTCHA, email verification, or 2FA code. Complete it in the browser window — the app will automatically continue once you reach Discord!'
      };
    } catch (err: any) {
      return {
        success: false,
        step: 'authenticate',
        requires2FA: true,
        challengeMessage: `Please complete Discord login in the browser window. (${err.message})`
      };
    }
  }

  async navigateToPasswordPage(page: Page, account: Account): Promise<ActionResult> {
    try {
      if (!page.url().includes('/channels/')) {
        await page.goto('https://discord.com/channels/@me', {
          waitUntil: 'domcontentloaded',
          timeout: 25000
        }).catch(() => {});
        await page.waitForTimeout(2500);
      }

      // Open User Settings gear button
      const settingsBtn = await this.findVisibleLocator(
        page,
        ['button[aria-label="User Settings" i]', 'button[aria-label*="Settings" i]', 'button[aria-label*="إعدادات" i]'],
        4000
      );
      if (settingsBtn) {
        await settingsBtn.click().catch(() => {});
        await page.waitForTimeout(1500);
      }

      // Click "Change Password" button inside My Account settings
      const changePassBtn = await this.findVisibleLocator(
        page,
        ['button:has-text("Change Password")', 'button:has-text("تغيير كلمة المرور")'],
        4000
      );
      if (changePassBtn) {
        await changePassBtn.click().catch(() => {});
        await page.waitForTimeout(1500);
      }

      return { success: true, step: 'navigate_password_page' };
    } catch (err: any) {
      return {
        success: false,
        step: 'navigate_password_page',
        requires2FA: true,
        challengeMessage: 'Please open Discord User Settings -> Change Password modal in the browser.'
      };
    }
  }

  async changePassword(page: Page, account: Account, newPassword: string): Promise<ActionResult> {
    return await this.smartChangePasswordOnPage(page, account, newPassword);
  }

  async verifySuccess(page: Page): Promise<ActionResult> {
    await page.waitForTimeout(2000);
    return { success: true, step: 'verify_success' };
  }
}
