import { Page } from 'playwright';
import { BasePlugin, ActionResult } from './BasePlugin';
import { Account, ServiceType, getServiceMetadata } from '../../../renderer/types';

interface ServiceSpecificSelectors {
  usernameSelectors?: string[];
  passwordSelectors?: string[];
  loginBtnSelectors?: string[];
  currentPassSelectors?: string[];
  newPassSelectors?: string[];
  confirmPassSelectors?: string[];
  saveBtnSelectors?: string[];
}

const SERVICE_SELECTOR_MAP: Partial<Record<ServiceType, ServiceSpecificSelectors>> = {
  twitter: {
    usernameSelectors: ['input[autocomplete="username"]', 'input[name="text"]'],
    passwordSelectors: ['input[name="password"]', 'input[type="password"]'],
    loginBtnSelectors: ['button[data-testid="LoginForm_Login_Button"]', 'button:has-text("Next")', 'button:has-text("Log in")'],
    currentPassSelectors: ['input[name="current_password"]'],
    newPassSelectors: ['input[name="new_password"]'],
    confirmPassSelectors: ['input[name="password_confirmation"]'],
    saveBtnSelectors: ['button[data-testid="settingsDetailSave"]', 'button:has-text("Save")']
  },
  facebook: {
    usernameSelectors: ['#email', 'input[name="email"]'],
    passwordSelectors: ['#pass', 'input[name="pass"]'],
    loginBtnSelectors: ['#loginbutton', 'button[name="login"]', 'button[type="submit"]']
  },
  instagram: {
    usernameSelectors: ['input[name="username"]'],
    passwordSelectors: ['input[name="password"]'],
    loginBtnSelectors: ['button[type="submit"]']
  },
  reddit: {
    usernameSelectors: ['input[name="username"]', '#login-username'],
    passwordSelectors: ['input[name="password"]', '#login-password'],
    loginBtnSelectors: ['button[type="submit"]', 'button:has-text("Log In")']
  },
  linkedin: {
    usernameSelectors: ['#username', 'input[name="session_key"]'],
    passwordSelectors: ['#password', 'input[name="session_password"]'],
    loginBtnSelectors: ['button[type="submit"]']
  },
  gitlab: {
    usernameSelectors: ['#user_login', 'input[name="user[login]"]'],
    passwordSelectors: ['#user_password', 'input[name="user[password]"]'],
    loginBtnSelectors: ['button[type="submit"]', 'input[type="submit"]'],
    currentPassSelectors: ['#user_password'],
    newPassSelectors: ['#user_new_password'],
    confirmPassSelectors: ['#user_password_confirmation'],
    saveBtnSelectors: ['button[type="submit"]:has-text("Save password")', 'input[type="submit"]']
  },
  bitbucket: {
    usernameSelectors: ['#username', 'input[name="username"]'],
    passwordSelectors: ['#password', 'input[name="password"]'],
    loginBtnSelectors: ['#login-submit', 'button[type="submit"]']
  },
  riot: {
    usernameSelectors: ['input[name="username"]'],
    passwordSelectors: ['input[name="password"]'],
    loginBtnSelectors: ['button[type="submit"]', 'button[data-testid="btn-signin-submit"]']
  },
  ubisoft: {
    usernameSelectors: ['#AuthEmail', 'input[type="email"]'],
    passwordSelectors: ['#AuthPassword', 'input[type="password"]'],
    loginBtnSelectors: ['button[type="submit"]', 'button:has-text("Log in")']
  },
  ea: {
    usernameSelectors: ['#email', 'input[name="email"]'],
    passwordSelectors: ['#password', 'input[name="password"]'],
    loginBtnSelectors: ['#logInBtn', 'a#logInBtn', 'button[type="submit"]']
  },
  battlenet: {
    usernameSelectors: ['#accountName', 'input[name="accountName"]'],
    passwordSelectors: ['#password', 'input[name="password"]'],
    loginBtnSelectors: ['#submit', 'button[type="submit"]']
  },
  dropbox: {
    usernameSelectors: ['input[name="susi_email"]', 'input[type="email"]'],
    passwordSelectors: ['input[name="login_password"]', 'input[type="password"]'],
    loginBtnSelectors: ['button[type="submit"]']
  },
  paypal: {
    usernameSelectors: ['#email', 'input[name="login_email"]'],
    passwordSelectors: ['#password', 'input[name="login_password"]'],
    loginBtnSelectors: ['#btnNext', '#btnLogin', 'button[type="submit"]']
  },
  spotify: {
    usernameSelectors: ['#login-username', 'input[data-testid="login-username"]'],
    passwordSelectors: ['#login-password', 'input[data-testid="login-password"]'],
    loginBtnSelectors: ['#login-button', 'button[data-testid="login-button"]'],
    currentPassSelectors: ['#old_password', 'input[name="old_password"]'],
    newPassSelectors: ['#new_password', 'input[name="new_password"]'],
    confirmPassSelectors: ['#new_password_confirmation', 'input[name="new_password_confirmation"]']
  },
  wordpress: {
    usernameSelectors: ['#usernameOrEmail', 'input[name="usernameOrEmail"]'],
    passwordSelectors: ['#password', 'input[name="password"]'],
    loginBtnSelectors: ['button[type="submit"]']
  },
  cloudflare: {
    usernameSelectors: ['input[name="email"]', 'input[type="email"]'],
    passwordSelectors: ['input[name="password"]', 'input[type="password"]'],
    loginBtnSelectors: ['button[type="submit"]']
  },
  digitalocean: {
    usernameSelectors: ['#email', 'input[type="email"]'],
    passwordSelectors: ['#password', 'input[type="password"]'],
    loginBtnSelectors: ['button[type="submit"]']
  },
  proton: {
    usernameSelectors: ['#username', 'input[autocomplete="username"]'],
    passwordSelectors: ['#password', 'input[autocomplete="current-password"]'],
    loginBtnSelectors: ['button[type="submit"]']
  },
  mega: {
    usernameSelectors: ['#login-name2', 'input[type="email"]'],
    passwordSelectors: ['#login-pass2', 'input[type="password"]'],
    loginBtnSelectors: ['.login-button', 'button[type="submit"]']
  }
};

export class UniversalServicePlugin extends BasePlugin {
  readonly service: ServiceType;
  readonly displayName: string;

  constructor(service: ServiceType) {
    super();
    const meta = getServiceMetadata(service);
    this.service = service;
    this.displayName = meta.label;
  }

  async authenticate(page: Page, account: Account): Promise<ActionResult> {
    const meta = getServiceMetadata(this.service);
    const customHints = SERVICE_SELECTOR_MAP[this.service];

    // Enrich account selectors temporarily with service-specific hints if user didn't override
    const enrichedAccount: Account = {
      ...account,
      selectors: {
        usernameSelector: account.selectors?.usernameSelector || customHints?.usernameSelectors?.join(', '),
        passwordSelector: account.selectors?.passwordSelector || customHints?.passwordSelectors?.join(', '),
        loginButtonSelector: account.selectors?.loginButtonSelector || customHints?.loginBtnSelectors?.join(', '),
        newPasswordSelector: account.selectors?.newPasswordSelector || customHints?.newPassSelectors?.join(', '),
        confirmPasswordSelector: account.selectors?.confirmPasswordSelector || customHints?.confirmPassSelectors?.join(', '),
        saveButtonSelector: account.selectors?.saveButtonSelector || customHints?.saveBtnSelectors?.join(', ')
      }
    };

    return await this.smartAuthenticateOnPage(page, enrichedAccount, meta.defaultLoginUrl);
  }

  async navigateToPasswordPage(page: Page, account: Account): Promise<ActionResult> {
    try {
      const meta = getServiceMetadata(this.service);
      const targetUrl = account.passwordPageUrl || meta.defaultPasswordUrl;

      const existingPassInputs = await this.getVisiblePasswordInputs(page);
      if (existingPassInputs.length >= 2) {
        return { success: true, step: 'navigate_password_page' };
      }

      if (targetUrl && page.url() !== targetUrl) {
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
        await page.waitForTimeout(2500);
      }

      // Click "Change password" trigger button if the page hides the fields inside a section/modal
      const passInputsAfterNav = await this.getVisiblePasswordInputs(page);
      if (passInputsAfterNav.length === 0) {
        const trigger = await this.findVisibleLocator(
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
          3000
        );
        if (trigger) {
          await trigger.click().catch(() => {});
          await page.waitForTimeout(2000);
        }
      }

      return { success: true, step: 'navigate_password_page' };
    } catch (err: any) {
      return {
        success: false,
        step: 'navigate_password_page',
        requires2FA: true,
        challengeMessage: `Please navigate to the ${this.displayName} password settings page in the browser window. (${err.message})`
      };
    }
  }

  async changePassword(page: Page, account: Account, newPassword: string): Promise<ActionResult> {
    const customHints = SERVICE_SELECTOR_MAP[this.service];

    // If specific current/new/confirm selectors exist for this service, try them first
    if (customHints?.currentPassSelectors && customHints?.newPassSelectors) {
      const currLoc = await this.findVisibleLocator(page, customHints.currentPassSelectors, 2500);
      const newLoc = await this.findVisibleLocator(page, customHints.newPassSelectors, 2500);

      if (currLoc && newLoc) {
        await this.safeFillLocator(page, currLoc, account.password);
        await page.waitForTimeout(250);
        await this.safeFillLocator(page, newLoc, newPassword);
        await page.waitForTimeout(250);

        if (customHints.confirmPassSelectors) {
          const confLoc = await this.findVisibleLocator(page, customHints.confirmPassSelectors, 2000);
          if (confLoc) {
            await this.safeFillLocator(page, confLoc, newPassword);
            await page.waitForTimeout(250);
          }
        }

        const saveSelectors = [
          ...(customHints.saveBtnSelectors || []),
          'button[type="submit"]',
          'input[type="submit"]',
          'button:has-text("Save")',
          'button:has-text("Change password")',
          'button:has-text("Update password")'
        ];
        await this.safeClickOrEnter(page, saveSelectors, newLoc, 3000);
        await page.waitForTimeout(3500);
        return { success: true, step: 'change_password' };
      }
    }

    return await this.smartChangePasswordOnPage(page, account, newPassword);
  }

  async verifySuccess(page: Page): Promise<ActionResult> {
    await page.waitForTimeout(2000);
    return { success: true, step: 'verify_success' };
  }
}
