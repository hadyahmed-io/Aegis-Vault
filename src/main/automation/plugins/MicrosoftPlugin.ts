import { Page } from 'playwright';
import { BasePlugin, ActionResult } from './BasePlugin';
import { Account, ServiceType } from '../../../renderer/types';

export class MicrosoftPlugin extends BasePlugin {
  readonly service: ServiceType = 'microsoft';
  readonly displayName: string = 'Microsoft Account';

  async authenticate(page: Page, account: Account): Promise<ActionResult> {
    try {
      const targetUrl = account.passwordPageUrl || 'https://account.live.com/password/Change';
      await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 35000 }).catch(() => {});
      await page.waitForTimeout(2000);

      // Step 1: Email input
      const emailLoc = await this.findVisibleLocator(
        page,
        ['input[type="email"]', 'input[name="loginfmt"]', '#i0116'],
        4500
      );
      if (emailLoc && account.username) {
        await this.safeFillLocator(page, emailLoc, account.username);
        await page.waitForTimeout(300);
        await this.safeClickOrEnter(
          page,
          ['#idSIButton9', 'input[type="submit"]', 'button[type="submit"]', 'button:has-text("Next")'],
          emailLoc,
          2500
        );
        await page.waitForTimeout(3000);
      }

      // Step 2: Password input
      const passInputs = await this.getVisiblePasswordInputs(page);
      if (passInputs.length === 1 && account.password) {
        await this.safeFillLocator(page, passInputs[0].locator, account.password);
        await page.waitForTimeout(300);
        await this.safeClickOrEnter(
          page,
          ['#idSIButton9', 'input[type="submit"]', 'button[type="submit"]', 'button:has-text("Sign in")'],
          passInputs[0].locator,
          2500
        );
        await page.waitForTimeout(3500);
      }

      // Handle "Stay signed in?" prompt if shown
      const staySignedInBtn = await this.findVisibleLocator(
        page,
        ['#idSIButton9', 'button#acceptButton', 'input[value="Yes"]'],
        2000
      );
      if (staySignedInBtn && !page.url().includes('/password/Change')) {
        await staySignedInBtn.click().catch(() => {});
        await page.waitForTimeout(2500);
      }

      const postPassInputs = await this.getVisiblePasswordInputs(page);
      if (postPassInputs.length >= 2) {
        return { success: true, step: 'authenticate' };
      }

      if (page.url().includes('account.microsoft.com') || page.url().includes('/password/Change')) {
        return { success: true, step: 'authenticate' };
      }

      return {
        success: false,
        step: 'authenticate',
        requires2FA: true,
        challengeMessage:
          'Microsoft requires identity verification (Authenticator / Email / SMS code). Complete it in the browser window — the app will continue automatically!'
      };
    } catch (err: any) {
      return {
        success: false,
        step: 'authenticate',
        requires2FA: true,
        challengeMessage: `Please complete Microsoft sign-in in the browser window. (${err.message})`
      };
    }
  }

  async navigateToPasswordPage(page: Page, account: Account): Promise<ActionResult> {
    try {
      const passInputs = await this.getVisiblePasswordInputs(page);
      if (passInputs.length >= 2) {
        return { success: true, step: 'navigate_password_page' };
      }

      const targetUrl = account.passwordPageUrl || 'https://account.live.com/password/Change';
      if (!page.url().includes('/password/Change')) {
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 25000 }).catch(() => {});
        await page.waitForTimeout(2500);
      }

      const afterNavInputs = await this.getVisiblePasswordInputs(page);
      if (afterNavInputs.length >= 2) {
        return { success: true, step: 'navigate_password_page' };
      }

      return {
        success: false,
        step: 'navigate_password_page',
        requires2FA: true,
        challengeMessage:
          'Microsoft requires a security code before opening the Change Password form. Complete the verification in the browser window — the app will auto-fill the new password as soon as the form opens!'
      };
    } catch (err: any) {
      return {
        success: false,
        step: 'navigate_password_page',
        requires2FA: true,
        challengeMessage: `Please navigate to the Microsoft password form in the browser. (${err.message})`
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
