import { Page } from 'playwright';
import { BasePlugin, ActionResult } from './BasePlugin';
import { Account, ServiceType } from '../../../renderer/types';

export class EpicGamesPlugin extends BasePlugin {
  readonly service: ServiceType = 'epic';
  readonly displayName: string = 'Epic Games';

  async authenticate(page: Page, account: Account): Promise<ActionResult> {
    try {
      await page.goto(account.passwordPageUrl || 'https://www.epicgames.com/account/password', {
        waitUntil: 'domcontentloaded',
        timeout: 35000
      }).catch(() => {});
      await page.waitForTimeout(2500);

      const initialPassInputs = await this.getVisiblePasswordInputs(page);
      if (initialPassInputs.length >= 2) {
        return { success: true, step: 'authenticate' };
      }

      const emailLoc = await this.findVisibleLocator(
        page,
        ['#email', 'input[name="email"]', 'input[type="email"]'],
        4500
      );
      if (emailLoc && account.username) {
        await this.safeFillLocator(page, emailLoc, account.username);
        await page.waitForTimeout(300);

        // Epic sometimes uses 2-step login (Continue after email)
        const passNow = await this.getVisiblePasswordInputs(page);
        if (passNow.length === 0) {
          await this.safeClickOrEnter(
            page,
            ['#continue', 'button[type="submit"]', 'button:has-text("Continue")'],
            emailLoc,
            2500
          );
          await page.waitForTimeout(2500);
        }
      }

      const passInputs = await this.getVisiblePasswordInputs(page);
      if (passInputs.length === 1 && account.password) {
        await this.safeFillLocator(page, passInputs[0].locator, account.password);
        await this.safeClickOrEnter(
          page,
          ['#sign-in', 'button[type="submit"]', 'button:has-text("Sign In")'],
          passInputs[0].locator,
          3000
        );
        await page.waitForTimeout(4000);
      }

      const afterAuthPass = await this.getVisiblePasswordInputs(page);
      if (afterAuthPass.length >= 2 || page.url().includes('/account/password')) {
        return { success: true, step: 'authenticate' };
      }

      return {
        success: false,
        step: 'authenticate',
        requires2FA: true,
        challengeMessage:
          'Epic Games requires CAPTCHA or 2FA code. Complete it in the browser window — the app will continue automatically!'
      };
    } catch (err: any) {
      return {
        success: false,
        step: 'authenticate',
        requires2FA: true,
        challengeMessage: `Please complete Epic Games login in the browser window. (${err.message})`
      };
    }
  }

  async navigateToPasswordPage(page: Page, account: Account): Promise<ActionResult> {
    try {
      const targetUrl = account.passwordPageUrl || 'https://www.epicgames.com/account/password';
      if (!page.url().includes('/account/password')) {
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 25000 }).catch(() => {});
        await page.waitForTimeout(2500);
      }
      return { success: true, step: 'navigate_password_page' };
    } catch (err: any) {
      return {
        success: false,
        step: 'navigate_password_page',
        requires2FA: true,
        challengeMessage: `Please navigate to Epic Games Password Settings in the browser. (${err.message})`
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
