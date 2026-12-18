import { Page } from 'playwright';
import { BasePlugin, ActionResult } from './BasePlugin';
import { Account, ServiceType, getServiceMetadata } from '../../../renderer/types';

export class GenericWebPlugin extends BasePlugin {
  readonly service: ServiceType;
  readonly displayName: string;

  constructor(service: ServiceType = 'generic', displayName: string = 'Generic Website') {
    super();
    this.service = service;
    this.displayName = displayName;
  }

  async authenticate(page: Page, account: Account): Promise<ActionResult> {
    const meta = getServiceMetadata(account.service);
    return await this.smartAuthenticateOnPage(page, account, meta.defaultLoginUrl);
  }

  async navigateToPasswordPage(page: Page, account: Account): Promise<ActionResult> {
    try {
      const meta = getServiceMetadata(account.service);
      const targetUrl = account.passwordPageUrl || meta.defaultPasswordUrl;

      // Check if we already have 2+ visible password inputs on the current page
      const existingInputs = await this.getVisiblePasswordInputs(page);
      if (existingInputs.length >= 2) {
        return { success: true, step: 'navigate_password_page' };
      }

      if (targetUrl && page.url() !== targetUrl) {
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
        await page.waitForTimeout(2500);
      }

      // Check if a "Change Password" button/tab needs to be clicked on the security page
      const passInputsAfterGoto = await this.getVisiblePasswordInputs(page);
      if (passInputsAfterGoto.length === 0) {
        const openFormBtn = await this.findVisibleLocator(
          page,
          [
            'button:has-text("Change password")',
            'button:has-text("Change Password")',
            'a:has-text("Change password")',
            'button:has-text("Update password")',
            'button:has-text("Edit password")',
            'button:has-text("تغيير كلمة المرور")',
            '[aria-label*="Change Password" i]'
          ],
          2500
        );
        if (openFormBtn) {
          await openFormBtn.click().catch(() => {});
          await page.waitForTimeout(2000);
        }
      }

      return { success: true, step: 'navigate_password_page' };
    } catch (err: any) {
      return {
        success: false,
        step: 'navigate_password_page',
        requires2FA: true,
        challengeMessage: `Please navigate to the password settings page in the browser window. (${err.message})`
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
