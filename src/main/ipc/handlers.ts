import { ipcMain, dialog, BrowserWindow } from 'electron';
import { vaultCrypto } from '../security/cryptoVault';
import { passwordHistoryManager } from '../security/passwordHistory';
import { dbManager } from '../db/database';
import { backupManager } from '../security/backupManager';
import { automationEngine, UserResolutionAction } from '../automation/AutomationEngine';
import { Account, BatchConfig, Folder, Tag, AppSettings } from '../../renderer/types';

export function registerIpcHandlers() {
  // Remove any previously registered handlers to prevent duplicate registration errors on reload
  const channels = [
    'vault:isInitialized',
    'vault:setup',
    'vault:unlock',
    'vault:lock',
    'vault:reset',
    'vault:isUnlocked',
    'vault:getStats',
    'accounts:list',
    'accounts:save',
    'accounts:delete',
    'accounts:getHistory',
    'accounts:checkReuse',
    'accounts:openSession',
    'folders:list',
    'folders:save',
    'tags:list',
    'tags:save',
    'batch:start',
    'batch:pause',
    'batch:resume',
    'batch:autoFillNow',
    'batch:emergencyStop',
    'backup:export',
    'backup:import',
    'logs:list',
    'settings:get',
    'settings:update',
    'window:minimize',
    'window:maximize',
    'window:close'
  ];

  for (const ch of channels) {
    ipcMain.removeHandler(ch);
  }

  // Window Controls
  ipcMain.handle('window:minimize', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    win?.minimize();
    return true;
  });

  ipcMain.handle('window:maximize', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) return false;
    if (win.isMaximized()) {
      win.unmaximize();
    } else {
      win.maximize();
    }
    return true;
  });

  ipcMain.handle('window:close', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    win?.close();
    return true;
  });

  // Vault & Auth
  ipcMain.handle('vault:isInitialized', () => {
    return dbManager.isVaultInitialized();
  });

  ipcMain.handle('vault:setup', (_, masterPassword: string) => {
    const { saltHex, authHashHex } = vaultCrypto.setupMasterPassword(masterPassword);
    dbManager.setMasterAuth(saltHex, authHashHex);
    dbManager.logActivity('vault_setup', 'info', 'Master Password established.');
    return true;
  });

  ipcMain.handle('vault:unlock', (_, masterPassword: string) => {
    const auth = dbManager.getMasterAuth();
    if (!auth) return false;
    const success = vaultCrypto.unlock(masterPassword, auth.saltHex, auth.authHashHex);
    if (success) {
      dbManager.logActivity('vault_unlock', 'info', 'Vault unlocked successfully.');
    } else {
      dbManager.logActivity('vault_unlock_fail', 'warning', 'Invalid master password attempt.');
    }
    return success;
  });

  ipcMain.handle('vault:lock', () => {
    vaultCrypto.lock();
    dbManager.logActivity('vault_lock', 'info', 'Vault locked.');
    return true;
  });

  ipcMain.handle('vault:reset', () => {
    dbManager.resetVault();
    return true;
  });

  ipcMain.handle('vault:isUnlocked', () => {
    return vaultCrypto.getUnlocked();
  });

  ipcMain.handle('vault:getStats', () => {
    return dbManager.getVaultStats();
  });

  // Accounts
  ipcMain.handle('accounts:list', () => {
    return dbManager.getAccounts();
  });

  ipcMain.handle('accounts:save', (_, account: Account) => {
    return dbManager.saveAccount(account);
  });

  ipcMain.handle('accounts:delete', (_, id: string) => {
    dbManager.deleteAccount(id);
    return true;
  });

  ipcMain.handle('accounts:getHistory', (_, accountId: string) => {
    return dbManager.getAccountHistory(accountId);
  });

  ipcMain.handle('accounts:checkReuse', (_, accountId: string, candidatePassword: string) => {
    const history = dbManager.getAccountHistory(accountId);
    const acc = dbManager.getAccountById(accountId);
    if (acc && acc.password === candidatePassword) {
      return true;
    }
    return passwordHistoryManager.isPasswordReused(candidatePassword, history);
  });

  ipcMain.handle('accounts:openSession', async (_, accountId: string) => {
    return await automationEngine.openAccountBrowserSession(accountId);
  });

  // Folders & Tags
  ipcMain.handle('folders:list', () => {
    return dbManager.getFolders();
  });

  ipcMain.handle('folders:save', (_, folder: Folder) => {
    dbManager.saveFolder(folder);
    return true;
  });

  ipcMain.handle('tags:list', () => {
    return dbManager.getTags();
  });

  ipcMain.handle('tags:save', (_, tag: Tag) => {
    dbManager.saveTag(tag);
    return true;
  });

  // Batch Automation
  ipcMain.handle('batch:start', async (event, config: BatchConfig) => {
    automationEngine.setStatusCallback((state) => {
      if (!event.sender.isDestroyed()) {
        event.sender.send('batch:statusUpdate', state);
      }
    });

    return await automationEngine.executeBatch(config);
  });

  ipcMain.handle('batch:pause', async () => {
    await automationEngine.pauseExecution();
    return true;
  });

  ipcMain.handle('batch:resume', (_, action?: UserResolutionAction) => {
    automationEngine.resumeExecution(action || 'resume');
    return true;
  });

  ipcMain.handle('batch:autoFillNow', async () => {
    return await automationEngine.triggerAutoFillNow();
  });

  ipcMain.handle('batch:emergencyStop', async () => {
    await automationEngine.stopExecution();
    return true;
  });

  // Backups
  ipcMain.handle('backup:export', async () => {
    const { filePath } = await dialog.showSaveDialog({
      title: 'Export Encrypted Vault Backup',
      defaultPath: `vault_backup_${new Date().toISOString().slice(0, 10)}.uvault`,
      filters: [{ name: 'Encrypted Vault', extensions: ['uvault'] }]
    });

    if (filePath) {
      backupManager.createEncryptedBackup(dbManager.getFullVaultData(), filePath);
      dbManager.logActivity('backup_export', 'success', `Exported encrypted backup to ${filePath}`);
      return filePath;
    }
    return null;
  });

  ipcMain.handle('backup:import', async () => {
    const { filePaths } = await dialog.showOpenDialog({
      title: 'Restore Encrypted Vault Backup',
      filters: [{ name: 'Encrypted Vault', extensions: ['uvault'] }],
      properties: ['openFile']
    });

    if (filePaths && filePaths.length > 0) {
      const restoredData = backupManager.restoreEncryptedBackup(filePaths[0]);
      dbManager.restoreFullVaultData(restoredData);
      dbManager.logActivity('backup_import', 'success', `Restored vault from ${filePaths[0]}`);
      return true;
    }
    return false;
  });

  // Logs & Settings
  ipcMain.handle('logs:list', () => {
    return dbManager.getLogs();
  });

  ipcMain.handle('settings:get', () => {
    return dbManager.getSettings();
  });

  ipcMain.handle('settings:update', (_, settings: Partial<AppSettings>) => {
    return dbManager.updateSettings(settings);
  });
}
