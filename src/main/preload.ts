import { contextBridge, ipcRenderer } from 'electron';
import { Account, BatchConfig, Folder, Tag, AppSettings, BatchExecutionState } from '../renderer/types';

const api = {
  // Vault & Auth
  isVaultInitialized: () => ipcRenderer.invoke('vault:isInitialized'),
  setupMasterPassword: (password: string) => ipcRenderer.invoke('vault:setup', password),
  unlockVault: (password: string) => ipcRenderer.invoke('vault:unlock', password),
  lockVault: () => ipcRenderer.invoke('vault:lock'),
  resetVault: () => ipcRenderer.invoke('vault:reset'),
  isVaultUnlocked: () => ipcRenderer.invoke('vault:isUnlocked'),
  getVaultStats: () => ipcRenderer.invoke('vault:getStats'),

  // Accounts
  getAccounts: () => ipcRenderer.invoke('accounts:list'),
  saveAccount: (account: Account) => ipcRenderer.invoke('accounts:save', account),
  deleteAccount: (id: string) => ipcRenderer.invoke('accounts:delete', id),
  getAccountHistory: (accountId: string) => ipcRenderer.invoke('accounts:getHistory', accountId),
  checkPasswordReuse: (accountId: string, candidatePassword: string) =>
    ipcRenderer.invoke('accounts:checkReuse', accountId, candidatePassword),
  openAccountSession: (accountId: string) => ipcRenderer.invoke('accounts:openSession', accountId),

  // Folders & Tags
  getFolders: () => ipcRenderer.invoke('folders:list'),
  saveFolder: (folder: Folder) => ipcRenderer.invoke('folders:save', folder),
  getTags: () => ipcRenderer.invoke('tags:list'),
  saveTag: (tag: Tag) => ipcRenderer.invoke('tags:save', tag),

  // Batch Automation
  startBatch: (config: BatchConfig) => ipcRenderer.invoke('batch:start', config),
  pauseBatch: () => ipcRenderer.invoke('batch:pause'),
  resumeBatch: (action?: 'resume' | 'manual_success' | 'skip') => ipcRenderer.invoke('batch:resume', action),
  autoFillNow: () => ipcRenderer.invoke('batch:autoFillNow'),
  emergencyStopBatch: () => ipcRenderer.invoke('batch:emergencyStop'),

  onBatchStatusUpdate: (callback: (state: BatchExecutionState) => void) => {
    const handler = (_: any, state: BatchExecutionState) => callback(state);
    ipcRenderer.on('batch:statusUpdate', handler);
    return () => {
      ipcRenderer.removeListener('batch:statusUpdate', handler);
    };
  },

  // Backup
  exportBackup: () => ipcRenderer.invoke('backup:export'),
  importBackup: () => ipcRenderer.invoke('backup:import'),

  // Logs & Settings
  getLogs: () => ipcRenderer.invoke('logs:list'),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  updateSettings: (settings: Partial<AppSettings>) => ipcRenderer.invoke('settings:update', settings),

  // Window Controls
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  maximizeWindow: () => ipcRenderer.invoke('window:maximize'),
  closeWindow: () => ipcRenderer.invoke('window:close')
};

contextBridge.exposeInMainWorld('electronAPI', api);

export type ElectronAPI = typeof api;
