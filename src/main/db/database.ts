import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { app } from 'electron';
import { vaultCrypto } from '../security/cryptoVault';
import { passwordHistoryManager } from '../security/passwordHistory';
import { 
  Account, 
  Folder, 
  Tag, 
  AppSettings, 
  AuditLog, 
  PasswordHistoryEntry,
  VaultStats 
} from '../../renderer/types';

interface DatabaseSchema {
  masterAuth?: {
    saltHex: string;
    authHashHex: string;
    createdAt: string;
  };
  accounts: Account[];
  folders: Folder[];
  tags: Tag[];
  history: PasswordHistoryEntry[];
  logs: AuditLog[];
  settings: AppSettings;
}

const DEFAULT_SETTINGS: AppSettings = {
  autoLockMinutes: 15,
  historyLimit: 5,
  theme: 'dark',
  screenshotsEnabled: true,
  maxRetries: 2,
  defaultDryRun: false,
  autoBackupBeforeBatch: true,
};

const DEFAULT_FOLDERS: Folder[] = [
  { id: 'f-social', name: 'Social Media', icon: 'share-2' },
  { id: 'f-gaming', name: 'Gaming', icon: 'gamepad-2' },
  { id: 'f-dev', name: 'Developer & Cloud', icon: 'code' },
  { id: 'f-personal', name: 'Personal & Work', icon: 'user' },
];

const DEFAULT_TAGS: Tag[] = [
  { id: 't-critical', name: 'Critical', color: '#F04472' },
  { id: 't-frequent', name: 'Frequently Used', color: '#258BFF' },
  { id: 't-shared', name: 'Shared', color: '#804DF8' },
  { id: 't-2fa', name: '2FA Enabled', color: '#12D99B' },
];

export class DatabaseManager {
  private dbPath: string;
  private memoryDb: DatabaseSchema;

  constructor() {
    const userData = app ? app.getPath('userData') : process.cwd();
    this.dbPath = path.join(userData, 'vault.db.json');
    this.memoryDb = this.loadDatabase();
  }

  private loadDatabase(): DatabaseSchema {
    try {
      if (fs.existsSync(this.dbPath)) {
        const fileContent = fs.readFileSync(this.dbPath, 'utf8');
        const parsed = JSON.parse(fileContent);
        return {
          masterAuth: parsed.masterAuth,
          accounts: parsed.accounts || [],
          folders: parsed.folders || DEFAULT_FOLDERS,
          tags: parsed.tags || DEFAULT_TAGS,
          history: parsed.history || [],
          logs: parsed.logs || [],
          settings: { ...DEFAULT_SETTINGS, ...parsed.settings }
        };
      }
    } catch (err) {
      console.error('Error loading database, initializing clean schema:', err);
    }

    return {
      accounts: [],
      folders: DEFAULT_FOLDERS,
      tags: DEFAULT_TAGS,
      history: [],
      logs: [],
      settings: DEFAULT_SETTINGS
    };
  }

  public saveDatabase(): void {
    try {
      const tempPath = `${this.dbPath}.tmp`;
      fs.writeFileSync(tempPath, JSON.stringify(this.memoryDb, null, 2), 'utf8');
      fs.renameSync(tempPath, this.dbPath);
    } catch (err) {
      console.error('Failed to save database:', err);
    }
  }

  // Master Auth
  public isVaultInitialized(): boolean {
    return !!this.memoryDb.masterAuth;
  }

  public getMasterAuth() {
    return this.memoryDb.masterAuth;
  }

  public setMasterAuth(saltHex: string, authHashHex: string): void {
    this.memoryDb.masterAuth = {
      saltHex,
      authHashHex,
      createdAt: new Date().toISOString()
    };
    this.saveDatabase();
  }

  public resetVault(): void {
    vaultCrypto.lock();
    this.memoryDb = {
      masterAuth: undefined,
      accounts: [],
      folders: DEFAULT_FOLDERS,
      tags: DEFAULT_TAGS,
      history: [],
      logs: [],
      settings: DEFAULT_SETTINGS
    };
    this.saveDatabase();

    // Remove residual backup, session profile, and diagnostic screenshot directories inside userData
    const userData = app ? app.getPath('userData') : process.cwd();
    for (const subDir of ['backups', 'browser_profiles', 'screenshots']) {
      try {
        const target = path.join(userData, subDir);
        if (fs.existsSync(target)) {
          fs.rmSync(target, { recursive: true, force: true });
        }
      } catch (err) {
        console.error(`Failed cleaning ${subDir} during vault reset:`, err);
      }
    }
  }

  // Accounts
  public getAccounts(): Account[] {
    if (!vaultCrypto.getUnlocked()) return [];
    
    // Decrypt passwords for unlocked vault in memory
    return this.memoryDb.accounts.map(acc => {
      try {
        return {
          ...acc,
          password: vaultCrypto.decrypt(acc.password)
        };
      } catch (err) {
        return acc;
      }
    });
  }

  public getAccountById(id: string): Account | undefined {
    const accounts = this.getAccounts();
    return accounts.find(a => a.id === id);
  }

  public saveAccount(account: Account): Account {
    if (!vaultCrypto.getUnlocked()) {
      throw new Error('Vault locked.');
    }

    const encryptedPassword = vaultCrypto.encrypt(account.password);
    const existingIndex = this.memoryDb.accounts.findIndex(a => a.id === account.id);

    const now = new Date().toISOString();
    const accountRecord: Account = {
      ...account,
      password: encryptedPassword,
      lastModified: now,
      lastPasswordChange: account.lastPasswordChange || now
    };

    if (existingIndex >= 0) {
      this.memoryDb.accounts[existingIndex] = accountRecord;
    } else {
      this.memoryDb.accounts.push(accountRecord);
    }

    this.saveDatabase();
    this.logActivity('save_account', 'success', `Saved account ${account.name}`, account.id, account.name);

    return {
      ...accountRecord,
      password: account.password
    };
  }

  public updateAccountPasswordSuccess(accountId: string, newPassword: string): void {
    if (!vaultCrypto.getUnlocked()) {
      throw new Error('Vault locked.');
    }

    const account = this.memoryDb.accounts.find(a => a.id === accountId);
    if (!account) return;

    // 1. Record old password in history before updating
    const oldEncryptedPassword = account.password;
    this.recordPasswordHistory(accountId, oldEncryptedPassword);

    // 2. Encrypt & update new password
    const newEncryptedPassword = vaultCrypto.encrypt(newPassword);
    const now = new Date().toISOString();

    account.password = newEncryptedPassword;
    account.lastPasswordChange = now;
    account.lastModified = now;
    account.status = 'synced';

    this.saveDatabase();
    this.logActivity('password_change_success', 'success', `Successfully updated password for ${account.name}`, account.id, account.name);
  }

  public deleteAccount(id: string): void {
    const acc = this.memoryDb.accounts.find(a => a.id === id);
    this.memoryDb.accounts = this.memoryDb.accounts.filter(a => a.id !== id);
    this.memoryDb.history = this.memoryDb.history.filter(h => h.accountId !== id);
    this.saveDatabase();
    if (acc) {
      this.logActivity('delete_account', 'info', `Deleted account ${acc.name}`, id, acc.name);
    }
  }

  // Password History
  public recordPasswordHistory(accountId: string, encryptedPassword: string): void {
    const entry: PasswordHistoryEntry = {
      id: `hist-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
      accountId,
      encryptedPassword,
      changedAt: new Date().toISOString()
    };

    this.memoryDb.history.push(entry);

    // Trim history to limit
    const accountHistory = this.memoryDb.history.filter(h => h.accountId === accountId);
    const trimmed = passwordHistoryManager.trimHistory(accountHistory, this.memoryDb.settings.historyLimit);

    // Re-assign history excluding older items
    this.memoryDb.history = [
      ...this.memoryDb.history.filter(h => h.accountId !== accountId),
      ...trimmed
    ];

    this.saveDatabase();
  }

  public getAccountHistory(accountId: string): PasswordHistoryEntry[] {
    return this.memoryDb.history.filter(h => h.accountId === accountId);
  }

  // Folders & Tags
  public getFolders(): Folder[] {
    return this.memoryDb.folders;
  }

  public getTags(): Tag[] {
    return this.memoryDb.tags;
  }

  public saveFolder(folder: Folder): void {
    const index = this.memoryDb.folders.findIndex(f => f.id === folder.id);
    if (index >= 0) this.memoryDb.folders[index] = folder;
    else this.memoryDb.folders.push(folder);
    this.saveDatabase();
  }

  public saveTag(tag: Tag): void {
    const index = this.memoryDb.tags.findIndex(t => t.id === tag.id);
    if (index >= 0) this.memoryDb.tags[index] = tag;
    else this.memoryDb.tags.push(tag);
    this.saveDatabase();
  }

  // Settings
  public getSettings(): AppSettings {
    return this.memoryDb.settings;
  }

  public updateSettings(newSettings: Partial<AppSettings>): AppSettings {
    this.memoryDb.settings = { ...this.memoryDb.settings, ...newSettings };
    this.saveDatabase();
    return this.memoryDb.settings;
  }

  // Audit Logs
  public getLogs(): AuditLog[] {
    return this.memoryDb.logs;
  }

  public logActivity(
    operation: string, 
    status: 'success' | 'failure' | 'warning' | 'info', 
    details: string, 
    accountId?: string, 
    accountName?: string,
    screenshotPath?: string
  ): void {
    const log: AuditLog = {
      id: `log-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      timestamp: new Date().toISOString(),
      operation,
      status,
      details,
      accountId,
      accountName,
      screenshotPath
    };
    
    this.memoryDb.logs.unshift(log);
    // Keep max 500 logs
    if (this.memoryDb.logs.length > 500) {
      this.memoryDb.logs = this.memoryDb.logs.slice(0, 500);
    }
    this.saveDatabase();
  }

  // Full Vault Raw Backup Data
  public getFullVaultData() {
    return this.memoryDb;
  }

  public restoreFullVaultData(data: DatabaseSchema) {
    this.memoryDb = {
      ...data,
      settings: { ...DEFAULT_SETTINGS, ...data.settings }
    };
    this.saveDatabase();
  }

  // Vault Stats
  public getVaultStats(): VaultStats {
    const accounts = this.getAccounts();
    const now = Date.now();
    const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;

    let weakCount = 0;
    let oldCount = 0;
    const passwordSet = new Set<string>();
    let reusedCount = 0;

    for (const acc of accounts) {
      if (acc.password.length < 12) weakCount++;
      const changeAge = now - new Date(acc.lastPasswordChange).getTime();
      if (changeAge > ninetyDaysMs) oldCount++;

      if (passwordSet.has(acc.password)) reusedCount++;
      else passwordSet.add(acc.password);
    }

    // Calculate score (0 - 100)
    let score = 100;
    if (accounts.length > 0) {
      const weakPenalty = (weakCount / accounts.length) * 40;
      const oldPenalty = (oldCount / accounts.length) * 30;
      const reusePenalty = (reusedCount / accounts.length) * 30;
      score = Math.max(0, Math.round(100 - weakPenalty - oldPenalty - reusePenalty));
    }

    return {
      totalAccounts: accounts.length,
      weakPasswordsCount: weakCount,
      oldPasswordsCount: oldCount,
      reusedPasswordsCount: reusedCount,
      securityScore: score
    };
  }
}

export const dbManager = new DatabaseManager();
