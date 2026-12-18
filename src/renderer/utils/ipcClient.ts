import { ElectronAPI } from '../../main/preload';

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

const mockAPI: ElectronAPI = {
  isVaultInitialized: async () => false,
  setupMasterPassword: async () => true,
  unlockVault: async () => true,
  lockVault: async () => true,
  resetVault: async () => true,
  isVaultUnlocked: async () => false,
  getVaultStats: async () => ({
    totalAccounts: 0,
    weakPasswordsCount: 0,
    oldPasswordsCount: 0,
    reusedPasswordsCount: 0,
    securityScore: 100
  }),
  getAccounts: async () => [],
  saveAccount: async (acc) => acc,
  deleteAccount: async () => true,
  getAccountHistory: async () => [],
  checkPasswordReuse: async () => false,
  openAccountSession: async () => true,
  getFolders: async () => [
    { id: 'f-social', name: 'Social Media', icon: 'share-2' },
    { id: 'f-gaming', name: 'Gaming', icon: 'gamepad-2' },
    { id: 'f-dev', name: 'Developer & Cloud', icon: 'code' },
    { id: 'f-personal', name: 'Personal & Work', icon: 'user' }
  ],
  saveFolder: async () => true,
  getTags: async () => [
    { id: 't-critical', name: 'Critical', color: '#F04472' },
    { id: 't-frequent', name: 'Frequently Used', color: '#258BFF' },
    { id: 't-shared', name: 'Shared', color: '#804DF8' },
    { id: 't-2fa', name: '2FA Enabled', color: '#12D99B' }
  ],
  saveTag: async () => true,
  startBatch: async () => ({
    status: 'completed',
    totalCount: 0,
    currentIndex: 0,
    completedAccountIds: [],
    results: [],
    liveLogs: []
  }),
  pauseBatch: async () => true,
  resumeBatch: async () => true,
  autoFillNow: async () => true,
  emergencyStopBatch: async () => true,
  onBatchStatusUpdate: () => () => {},
  exportBackup: async () => null,
  importBackup: async () => false,
  getLogs: async () => [],
  getSettings: async () => ({
    autoLockMinutes: 15,
    historyLimit: 5,
    theme: 'dark',
    screenshotsEnabled: true,
    maxRetries: 2,
    defaultDryRun: false,
    autoBackupBeforeBatch: true
  }),
  updateSettings: async (s) => s as any,
  minimizeWindow: async () => true,
  maximizeWindow: async () => true,
  closeWindow: async () => true
};

export const api = window.electronAPI || mockAPI;
