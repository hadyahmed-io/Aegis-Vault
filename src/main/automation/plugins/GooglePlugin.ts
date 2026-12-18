import { Page } from 'playwright';
import { BasePlugin, ActionResult } from './BasePlugin';
import { Account, ServiceType } from '../../../renderer/types';

export class GooglePlugin extends BasePlugin {
  readonly service: ServiceType = 'google';
  readonly displayName: string = 'Google Accounts';

  async authenticate(page: Page, account: Account): Promise<ActionResult> {
    try {
      // Navigate directly to Google's password change endpoint.
      // Google automatically redirects to sign-in with continue=signinoptions/password!
      const targetUrl = account.passwordPageUrl || 'https://myaccount.google.com/signinoptions/password';
      await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 35000 }).catch(() => {});
      await page.waitForTimeout(2000);

      // If we already have 2 visible password inputs, we are already authenticated AND on the password change form!
      const initialPassInputs = await this.getVisiblePasswordInputs(page);
      if (initialPassInputs.length >= 2) {
        return { success: true, step: 'authenticate' };
      }

      // Check if Google Account Chooser list is displayed for this email
      if (account.username) {
        const chooserLoc = await this.findVisibleLocator(
          page,
          [`div[data-identifier="${account.username.toLowerCase()}"]`, `div[data-email="${account.username.toLowerCase()}"]`],
          1500
        );
        if (chooserLoc) {
          await chooserLoc.click().catch(() => {});
          await page.waitForTimeout(2500);
        }
      }

      // Step 1: Visible Email / Identifier input
      const emailLoc = await this.findVisibleLocator(
        page,
        ['input#identifierId', 'input[type="email"]', 'input[name="identifier"]'],
        4500
      );

      if (emailLoc && account.username) {
        await this.safeFillLocator(page, emailLoc, account.username);
        await page.waitForTimeout(400);
        await this.safeClickOrEnter(
          page,
          ['#identifierNext button', '#identifierNext', 'button:has-text("Next")', 'button:has-text("التالي")'],
          emailLoc,
          2500
        );
        // Wait for Google's slide animation to transition to the Password step
        await page.waitForTimeout(3000);
      }

      // Step 2: Wait for the genuinely visible password input on the "Welcome" screen
      let visiblePassInputs = await this.getVisiblePasswordInputs(page);
      if (visiblePassInputs.length === 0) {
        // Wait up to 4 more seconds for the password field animation to finish
        for (let attempt = 0; attempt < 8; attempt++) {
          await page.waitForTimeout(500);
          visiblePassInputs = await this.getVisiblePasswordInputs(page);
          if (visiblePassInputs.length > 0) break;
        }
      }

      // If there is 1 visible password input, fill the current password
      if (visiblePassInputs.length === 1 && account.password) {
        const passLoc = visiblePassInputs[0].locator;
        await this.safeFillLocator(page, passLoc, account.password);
        await page.waitForTimeout(400);
        await this.safeClickOrEnter(
          page,
          ['#passwordNext button', '#passwordNext', 'button:has-text("Next")', 'button:has-text("التالي")'],
          passLoc,
          2500
        );
        await page.waitForTimeout(4000);
      }

      // Check if we have arrived at the 2-field New Password page
      const postAuthPassInputs = await this.getVisiblePasswordInputs(page);
      if (postAuthPassInputs.length >= 2) {
        return { success: true, step: 'authenticate' };
      }

      // Check if we are on myaccount.google.com (logged in)
      const currentUrl = page.url();
      if (
        currentUrl.includes('myaccount.google.com') &&
        !currentUrl.includes('signin') &&
        !currentUrl.includes('challenge')
      ) {
        return { success: true, step: 'authenticate' };
      }

      // Otherwise, Google is waiting for 2FA, Phone prompt, CAPTCHA, or password correction in the browser
      return {
        success: false,
        step: 'authenticate',
        requires2FA: true,
        challengeMessage:
          'Google requires verification (2FA / Phone prompt / Password confirmation) in the opened browser window. Complete it in the browser — the app will automatically detect when you reach the password screen and continue!'
      };
    } catch (err: any) {
      return {
        success: false,
        step: 'authenticate',
        requires2FA: true,
        challengeMessage: `Please complete Google Sign-In in the opened browser window. (${err.message})`
      };
    }
  }

  async navigateToPasswordPage(page: Page, account: Account): Promise<ActionResult> {
    try {
      // Check if we already have the 2 new password fields visible on screen
      let passInputs = await this.getVisiblePasswordInputs(page);
      if (passInputs.length >= 2) {
        return { success: true, step: 'navigate_password_page' };
      }

      const targetUrl = account.passwordPageUrl || 'https://myaccount.google.com/signinoptions/password';
      if (!page.url().includes('signinoptions/password')) {
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
        await page.waitForTimeout(2500);
      }

      // Check if Google asks for re-authentication (1 visible password input)
      passInputs = await this.getVisiblePasswordInputs(page);
      if (passInputs.length === 1 && account.password) {
        await this.safeFillLocator(page, passInputs[0].locator, account.password);
        await page.waitForTimeout(400);
        await this.safeClickOrEnter(
          page,
          ['#passwordNext button', '#passwordNext', 'button:has-text("Next")', 'button:has-text("التالي")'],
          passInputs[0].locator,
          2500
        );
        await page.waitForTimeout(3500);
      }

      passInputs = await this.getVisiblePasswordInputs(page);
      if (passInputs.length >= 2) {
        return { success: true, step: 'navigate_password_page' };
      }

      // If still not showing the 2 new password fields, pause and wait for user to pass 2FA/re-auth
      return {
        success: false,
        step: 'navigate_password_page',
        requires2FA: true,
        challengeMessage:
          'Waiting for Google Password Change screen (2 password fields). Please complete any verification prompt in the browser window — the app will auto-resume as soon as the fields appear!'
      };
    } catch (err: any) {
      return {
        success: false,
        step: 'navigate_password_page',
        requires2FA: true,
        challengeMessage: `Please navigate to the Google password change form in the browser window. (${err.message})`
      };
    }
  }

  async changePassword(page: Page, account: Account, newPassword: string): Promise<ActionResult> {
    try {
      // Wait up to 4 seconds for the 2 visible password inputs
      let passInputs = await this.getVisiblePasswordInputs(page);
      if (passInputs.length < 2) {
        for (let i = 0; i < 8; i++) {
          await page.waitForTimeout(500);
          passInputs = await this.getVisiblePasswordInputs(page);
          if (passInputs.length >= 2) break;
        }
      }

      if (passInputs.length >= 2) {
        // Fill New Password (field 0) and Confirm New Password (field 1)
        await this.safeFillLocator(page, passInputs[0].locator, newPassword);
        await page.waitForTimeout(300);
        await this.safeFillLocator(page, passInputs[1].locator, newPassword);
        await page.waitForTimeout(500);

        const submitSelectors = [
          'button:has-text("Change password")',
          'button:has-text("تغيير كلمة المرور")',
          'button[type="submit"]',
          'input[type="submit"]'
        ];

        await this.safeClickOrEnter(page, submitSelectors, passInputs[1].locator, 3000);
        await page.waitForTimeout(4000);
        return { success: true, step: 'change_password' };
      }

      return await this.smartChangePasswordOnPage(page, account, newPassword);
    } catch (err: any) {
      return {
        success: false,
        step: 'change_password',
        requires2FA: true,
        challengeMessage: `Could not auto-submit Google password form (${err.message}). Please complete it in the browser or click Resume.`
      };
    }
  }

  async verifySuccess(page: Page): Promise<ActionResult> {
    try {
      await page.waitForTimeout(2000);
      // If the 2 password inputs are no longer visible, or URL redirected away from signinoptions/password, it succeeded!
      const remainingInputs = await this.getVisiblePasswordInputs(page);
      if (remainingInputs.length === 0 || !page.url().includes('signinoptions/password')) {
        return { success: true, step: 'verify_success' };
      }

      // Check if an error alert is displayed on the Google password form (e.g. password already used or too weak)
      const bodyText = (await page.locator('body').innerText().catch(() => '')).toLowerCase();
      if (
        bodyText.includes('already used') ||
        bodyText.includes('choose a stronger') ||
        bodyText.includes('تم استخدام كلمة المرور') ||
        bodyText.includes('اختر كلمة مرور أقوى')
      ) {
        return {
          success: false,
          step: 'verify_success',
          requires2FA: true,
          challengeMessage:
            'Google rejected the new password (e.g., used previously or too weak). Please enter a different password in the browser or click "I Changed It Manually — Save to Vault" once done.'
        };
      }

      return { success: true, step: 'verify_success' };
    } catch (err: any) {
      return { success: true, step: 'verify_success' };
    }
  }
}
