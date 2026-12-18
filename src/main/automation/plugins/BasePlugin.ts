import { Page, Locator } from 'playwright';
import { Account, ServiceType, getServiceMetadata } from '../../../renderer/types';

export interface ActionResult {
  success: boolean;
  step: string;
  error?: string;
  requires2FA?: boolean;
  challengeMessage?: string;
}

export abstract class BasePlugin {
  abstract readonly service: ServiceType;
  abstract readonly displayName: string;

  /**
   * Find the first genuinely visible and enabled element matching any of the selectors.
   * Uses Playwright Locators (never stale ElementHandles) and filters out hidden honeypot inputs and search bars.
   */
  public async findVisibleLocator(
    page: Page,
    selectors: string[],
    timeoutMs: number = 6000,
    excludeSearchBoxes: boolean = true
  ): Promise<Locator | null> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      if (page.isClosed()) return null;

      for (const sel of selectors) {
        try {
          const locator = page.locator(sel);
          const count = await locator.count();
          for (let i = 0; i < count; i++) {
            const item = locator.nth(i);
            const isVis = await item.isVisible().catch(() => false);
            if (!isVis) continue;

            // Ensure element has non-zero bounding box and is not aria-hidden
            const box = await item.boundingBox().catch(() => null);
            if (!box || box.width < 5 || box.height < 5) continue;

            const ariaHidden = await item.getAttribute('aria-hidden').catch(() => null);
            if (ariaHidden === 'true') continue;

            if (excludeSearchBoxes) {
              const id = ((await item.getAttribute('id').catch(() => '')) || '').toLowerCase();
              const name = ((await item.getAttribute('name').catch(() => '')) || '').toLowerCase();
              const placeholder = ((await item.getAttribute('placeholder').catch(() => '')) || '').toLowerCase();
              const role = ((await item.getAttribute('role').catch(() => '')) || '').toLowerCase();
              const type = ((await item.getAttribute('type').catch(() => '')) || '').toLowerCase();
              const ariaLabel = ((await item.getAttribute('aria-label').catch(() => '')) || '').toLowerCase();

              if (
                type === 'search' ||
                role === 'searchbox' ||
                id.includes('search') ||
                name.includes('search') ||
                name === 'q' ||
                name === 'term' ||
                placeholder.includes('search') ||
                ariaLabel.includes('search')
              ) {
                continue;
              }
            }

            return item;
          }
        } catch {
          // Ignore transient DOM detachment during SPA transitions
        }
      }

      await page.waitForTimeout(250).catch(() => {});
    }

    return null;
  }

  /**
   * Find all genuinely visible password inputs on the current page.
   * Filters out hidden autofill traps (like Google's hidden input[type="password"]).
   */
  public async getVisiblePasswordInputs(page: Page): Promise<{ locator: Locator; meta: string }[]> {
    const results: { locator: Locator; meta: string }[] = [];
    if (page.isClosed()) return results;

    try {
      const allPass = page.locator('input[type="password"]');
      const count = await allPass.count();

      for (let i = 0; i < count; i++) {
        const item = allPass.nth(i);
        const isVis = await item.isVisible().catch(() => false);
        if (!isVis) continue;

        const box = await item.boundingBox().catch(() => null);
        if (!box || box.width < 10 || box.height < 10) continue;

        const ariaHidden = await item.getAttribute('aria-hidden').catch(() => null);
        const tabIndex = await item.getAttribute('tabindex').catch(() => null);
        if (ariaHidden === 'true' || tabIndex === '-1') continue;

        const isDisabled = await item.isDisabled().catch(() => false);
        if (isDisabled) continue;

        const name = (await item.getAttribute('name').catch(() => '')) || '';
        const id = (await item.getAttribute('id').catch(() => '')) || '';
        const autocomplete = (await item.getAttribute('autocomplete').catch(() => '')) || '';
        const placeholder = (await item.getAttribute('placeholder').catch(() => '')) || '';
        const ariaLabel = (await item.getAttribute('aria-label').catch(() => '')) || '';

        const meta = `${name} ${id} ${autocomplete} ${placeholder} ${ariaLabel}`.toLowerCase();
        results.push({ locator: item, meta });
      }
    } catch {
      // Ignore transient errors
    }

    return results;
  }

  /**
   * Check whether authentication/2FA has completed so the Auto-Watcher can automatically proceed to Navigation/Password Change.
   */
  public async isAuthenticationComplete(page: Page): Promise<boolean> {
    if (page.isClosed()) return false;
    try {
      const passInputs = await this.getVisiblePasswordInputs(page);
      if (passInputs.length >= 2) return true;

      const url = page.url().toLowerCase();
      const isStillOnAuthUrl =
        url.includes('login') ||
        url.includes('signin') ||
        url.includes('sign_in') ||
        url.includes('challenge') ||
        url.includes('two-factor') ||
        url.includes('2fa') ||
        url.includes('authenticate');

      if (!isStillOnAuthUrl && passInputs.length === 0) {
        return true;
      }
    } catch {}
    return false;
  }

  /**
   * Safely fill a visible Locator with human-like fallback if standard .fill() fails.
   */
  public async safeFillLocator(page: Page, locator: Locator, value: string): Promise<boolean> {
    try {
      await locator.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {});
      await locator.click({ timeout: 3000 }).catch(() => {});
      await page.waitForTimeout(150);

      try {
        await locator.fill(value, { timeout: 4000 });
        const currentVal = await locator.inputValue().catch(() => '');
        if (currentVal === value) {
          return true;
        }
      } catch {
        // Fallback to keyboard select-all + type
      }

      await locator.click({ timeout: 2000 });
      await page.keyboard.press('Control+A');
      await page.keyboard.press('Backspace');
      await page.waitForTimeout(100);
      await page.keyboard.type(value, { delay: 20 });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Find and fill the first visible input matching any of the given selectors.
   */
  public async safeFill(
    page: Page,
    selectors: string[],
    value: string,
    timeoutMs: number = 6000
  ): Promise<Locator | null> {
    const loc = await this.findVisibleLocator(page, selectors, timeoutMs);
    if (!loc) return null;

    const ok = await this.safeFillLocator(page, loc, value);
    return ok ? loc : null;
  }

  /**
   * Click the first visible button/element matching any of the selectors, or press Enter as fallback.
   */
  public async safeClickOrEnter(
    page: Page,
    selectors: string[],
    fallbackInputLocator?: Locator | null,
    timeoutMs: number = 3000
  ): Promise<boolean> {
    const btn = await this.findVisibleLocator(page, selectors, timeoutMs, false);
    if (btn) {
      try {
        await btn.scrollIntoViewIfNeeded({ timeout: 1500 }).catch(() => {});
        await btn.click({ timeout: 3000 });
        return true;
      } catch {
        // Fallback to Enter below
      }
    }

    if (fallbackInputLocator) {
      try {
        await fallbackInputLocator.press('Enter', { timeout: 2000 });
        return true;
      } catch {}
    }

    try {
      await page.keyboard.press('Enter');
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Detect if the current page is showing a 2FA, CAPTCHA, or security verification screen.
   */
  public async detectSecurityChallengeOnPage(page: Page): Promise<string | null> {
    if (page.isClosed()) return null;

    try {
      const url = page.url().toLowerCase();
      if (
        url.includes('/challenge/') ||
        url.includes('two-factor') ||
        url.includes('two_step_verification') ||
        url.includes('2fa') ||
        url.includes('captcha') ||
        url.includes('arkose') ||
        url.includes('checkpoint') ||
        url.includes('verify')
      ) {
        return 'Security verification (2FA / Challenge) detected on page. Please complete it in the browser window.';
      }

      const challengeSelectors = [
        'iframe[src*="recaptcha"]',
        'iframe[src*="hcaptcha"]',
        'iframe[src*="arkoselabs"]',
        'iframe[src*="turnstile"]',
        'input[name="totpPin"]',
        'input[name="otp"]',
        'input[autocomplete="one-time-code"]',
        'input[id*="two-factor"]',
        'input[id*="2fa"]'
      ];

      const found = await this.findVisibleLocator(page, challengeSelectors, 500, false);
      if (found) {
        return 'Two-Factor Authentication (2FA) or CAPTCHA detected. Please complete verification in the browser window.';
      }
    } catch {}

    return null;
  }

  /**
   * Universal smart password change routine that works across 2-field, 3-field, and modal-based password pages.
   */
  public async smartChangePasswordOnPage(
    page: Page,
    account: Account,
    newPassword: string
  ): Promise<ActionResult> {
    try {
      let passInputs = await this.getVisiblePasswordInputs(page);

      if (passInputs.length === 0) {
        const triggerSelectors = [
          'button:has-text("Change password")',
          'button:has-text("Change Password")',
          'a:has-text("Change password")',
          'a:has-text("Change my password")',
          'button:has-text("Update password")',
          'button:has-text("Edit password")',
          'button:has-text("تغيير كلمة المرور")',
          '[aria-label*="Change Password" i]',
          '[data-testid*="change-password" i]'
        ];
        const trigger = await this.findVisibleLocator(page, triggerSelectors, 2500, false);
        if (trigger) {
          await trigger.click().catch(() => {});
          await page.waitForTimeout(2000);
          passInputs = await this.getVisiblePasswordInputs(page);
        }
      }

      if (passInputs.length === 1) {
        const singleInput = passInputs[0];
        await this.safeFillLocator(page, singleInput.locator, account.password);
        await page.waitForTimeout(300);

        const nextSelectors = [
          '#passwordNext',
          'button[type="submit"]',
          'input[type="submit"]',
          'button:has-text("Next")',
          'button:has-text("Continue")',
          'button:has-text("Verify")',
          'button:has-text("Confirm")',
          'button:has-text("التالي")',
          'button:has-text("متابعة")',
          'button:has-text("تأكيد")'
        ];
        await this.safeClickOrEnter(page, nextSelectors, singleInput.locator, 2500);
        await page.waitForTimeout(3500);

        passInputs = await this.getVisiblePasswordInputs(page);
      }

      if (passInputs.length >= 3) {
        await this.safeFillLocator(page, passInputs[0].locator, account.password);
        await page.waitForTimeout(250);
        await this.safeFillLocator(page, passInputs[1].locator, newPassword);
        await page.waitForTimeout(250);
        await this.safeFillLocator(page, passInputs[2].locator, newPassword);
        await page.waitForTimeout(400);

        const saveSelectors = [
          ...(account.selectors?.saveButtonSelector ? [account.selectors.saveButtonSelector] : []),
          'button[type="submit"]',
          'input[type="submit"]',
          'button:has-text("Change password")',
          'button:has-text("Change Password")',
          'button:has-text("Update password")',
          'button:has-text("Save")',
          'button:has-text("Update")',
          'button:has-text("Confirm")',
          'button:has-text("Done")',
          'button:has-text("تغيير كلمة المرور")',
          'button:has-text("حفظ")',
          'button:has-text("تحديث")'
        ];

        await this.safeClickOrEnter(page, saveSelectors, passInputs[2].locator, 3000);
        await page.waitForTimeout(3500);
        return { success: true, step: 'change_password' };
      }

      if (passInputs.length === 2) {
        const firstMeta = passInputs[0].meta;
        const secondMeta = passInputs[1].meta;

        const isFirstCurrentPassword =
          firstMeta.includes('current') ||
          firstMeta.includes('old') ||
          firstMeta.includes('existing') ||
          firstMeta.includes('الحالية') ||
          firstMeta.includes('القديمة') ||
          (!secondMeta.includes('confirm') &&
            !secondMeta.includes('retype') &&
            !secondMeta.includes('repeat') &&
            !secondMeta.includes('تأكيد') &&
            firstMeta.includes('pass') &&
            secondMeta.includes('new'));

        if (isFirstCurrentPassword) {
          await this.safeFillLocator(page, passInputs[0].locator, account.password);
          await page.waitForTimeout(250);
          await this.safeFillLocator(page, passInputs[1].locator, newPassword);
        } else {
          await this.safeFillLocator(page, passInputs[0].locator, newPassword);
          await page.waitForTimeout(250);
          await this.safeFillLocator(page, passInputs[1].locator, newPassword);
        }

        await page.waitForTimeout(400);

        const saveSelectors = [
          ...(account.selectors?.saveButtonSelector ? [account.selectors.saveButtonSelector] : []),
          'button:has-text("Change password")',
          'button:has-text("Change Password")',
          'input[value*="Change Password" i]',
          'button:has-text("Update password")',
          'button:has-text("Save")',
          'button:has-text("Done")',
          'button:has-text("Update")',
          'button:has-text("تغيير كلمة المرور")',
          'button:has-text("حفظ")',
          'button[type="submit"]',
          'input[type="submit"]'
        ];

        await this.safeClickOrEnter(page, saveSelectors, passInputs[1].locator, 3000);
        await page.waitForTimeout(3500);
        return { success: true, step: 'change_password' };
      }

      return {
        success: false,
        step: 'change_password',
        requires2FA: true,
        challengeMessage:
          'Waiting for the password change fields to appear. Please complete any verification in the browser or navigate to the password form — the app will auto-detect the fields and fill your new password automatically!'
      };
    } catch (err: any) {
      return {
        success: false,
        step: 'change_password',
        requires2FA: true,
        challengeMessage: `Please complete verification in the browser window so the password fields become visible. (${err.message})`
      };
    }
  }

  /**
   * Universal multi-step authentication routine (handles 1-step and 2-step login forms, ignoring search boxes)
   */
  public async smartAuthenticateOnPage(
    page: Page,
    account: Account,
    defaultLoginUrl?: string
  ): Promise<ActionResult> {
    try {
      const meta = getServiceMetadata(account.service);
      const targetUrl =
        account.loginUrl ||
        defaultLoginUrl ||
        meta.defaultLoginUrl ||
        account.passwordPageUrl ||
        meta.defaultPasswordUrl;

      if (targetUrl) {
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 35000 }).catch(() => {});
        await page.waitForTimeout(2500);
      }

      const initialPassInputs = await this.getVisiblePasswordInputs(page);
      if (initialPassInputs.length >= 2) {
        return { success: true, step: 'authenticate' };
      }

      // Prioritize inputs inside forms that contain a password field, or explicit login/email attributes (never search bars!)
      const userSelectors = [
        ...(account.selectors?.usernameSelector ? [account.selectors.usernameSelector] : []),
        'form:has(input[type="password"]) input[type="email"]',
        'form:has(input[type="password"]) input[type="text"]',
        'input#identifierId',
        'input[type="email"]',
        'input[name="identifier"]',
        'input[name="username"]',
        'input[name="email"]',
        'input[name="login"]',
        'input[name="loginfmt"]',
        'input[id="login_field"]',
        'input[autocomplete="username"]',
        'input[autocomplete="email"]',
        'input[type="text"][name*="user" i]',
        'input[type="text"][id*="user" i]',
        'input[type="text"][name*="login" i]',
        'input[type="text"][id*="login" i]',
        'input[type="text"][name*="account" i]'
      ];

      const userLoc = await this.findVisibleLocator(page, userSelectors, 5000, true);
      const visiblePassBefore = await this.getVisiblePasswordInputs(page);

      if (userLoc && account.username) {
        await this.safeFillLocator(page, userLoc, account.username);
        await page.waitForTimeout(300);

        if (visiblePassBefore.length === 0) {
          const nextSelectors = [
            ...(account.selectors?.loginButtonSelector ? [account.selectors.loginButtonSelector] : []),
            '#identifierNext',
            'form button[type="submit"]',
            'input[type="submit"]',
            'button[type="submit"]',
            'button:has-text("Next")',
            'button:has-text("Continue")',
            'button:has-text("Sign in")',
            'button:has-text("Log in")',
            'button:has-text("التالي")',
            'button:has-text("متابعة")',
            'button:has-text("تسجيل الدخول")'
          ];
          await this.safeClickOrEnter(page, nextSelectors, userLoc, 3000);
          await page.waitForTimeout(3000);
        }
      }

      const visiblePassNow = await this.getVisiblePasswordInputs(page);
      if (visiblePassNow.length === 1 && account.password) {
        const passLoc = visiblePassNow[0].locator;
        await this.safeFillLocator(page, passLoc, account.password);
        await page.waitForTimeout(400);

        const loginSelectors = [
          ...(account.selectors?.loginButtonSelector ? [account.selectors.loginButtonSelector] : []),
          '#passwordNext',
          'form:has(input[type="password"]) button[type="submit"]',
          'input[type="submit"]',
          'button[type="submit"]',
          'button:has-text("Sign in")',
          'button:has-text("Log in")',
          'button:has-text("Next")',
          'button:has-text("Continue")',
          'button:has-text("تسجيل الدخول")',
          'button:has-text("التالي")'
        ];
        await this.safeClickOrEnter(page, loginSelectors, passLoc, 3000);
        await page.waitForTimeout(4000);
      }

      const challengeMsg = await this.detectSecurityChallengeOnPage(page);
      if (challengeMsg) {
        return {
          success: false,
          step: 'authenticate',
          requires2FA: true,
          challengeMessage: challengeMsg
        };
      }

      const remainingPass = await this.getVisiblePasswordInputs(page);
      if (remainingPass.length === 1 && page.url().toLowerCase().includes('login')) {
        return {
          success: false,
          step: 'authenticate',
          requires2FA: true,
          challengeMessage:
            'Please verify your login or complete 2FA in the opened browser window. The app will continue automatically once logged in!'
        };
      }

      return { success: true, step: 'authenticate' };
    } catch (err: any) {
      return {
        success: false,
        step: 'authenticate',
        requires2FA: true,
        challengeMessage: `Please complete sign-in in the opened browser window. (${err.message})`
      };
    }
  }

  abstract authenticate(page: Page, account: Account): Promise<ActionResult>;
  abstract navigateToPasswordPage(page: Page, account: Account): Promise<ActionResult>;
  abstract changePassword(page: Page, account: Account, newPassword: string): Promise<ActionResult>;
  abstract verifySuccess(page: Page): Promise<ActionResult>;
}
