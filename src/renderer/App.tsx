import React, { useState, useEffect, useRef } from 'react';
import { api } from './utils/ipcClient';
import {
  Account,
  Folder,
  Tag,
  AppSettings,
  VaultStats,
  BatchConfig,
  BatchExecutionState,
  AuditLog
} from './types';

import { TitleBar } from './components/layout/TitleBar';
import { Sidebar, NavTab } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { Footer } from './components/layout/Footer';
import { MasterPasswordModal } from './components/layout/MasterPasswordModal';

import { DashboardView } from './components/dashboard/DashboardView';
import { AccountManagerView } from './components/accounts/AccountManagerView';
import { AccountModal } from './components/accounts/AccountModal';
import { PasswordGeneratorView } from './components/generator/PasswordGeneratorView';
import { AuditLogsView } from './components/logs/AuditLogsView';
import { SettingsView } from './components/settings/SettingsView';

import { BatchChangerModal } from './components/batch/BatchChangerModal';
import { BatchProgressDrawer } from './components/batch/BatchProgressDrawer';
import { TwoFactorPromptModal } from './components/batch/TwoFactorPromptModal';
import { FinalSummaryReport } from './components/batch/FinalSummaryReport';
import { CheckCircle2, AlertCircle, X, Shield } from 'lucide-react';

const TAB_LABELS: Record<NavTab, string> = {
  dashboard: 'Security Overview',
  accounts: 'Accounts Vault',
  generator: 'Password Generator',
  logs: 'Audit & Activity',
  settings: 'Vault Settings'
};

export const App: React.FC = () => {
  // Vault authentication state (never assume unlocked prior to backend check)
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);

  // Navigation & Search
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // Account Modal state (for Add / Edit)
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);

  // Toast Notification
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'info';
  } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  };

  const [stats, setStats] = useState<VaultStats>({
    totalAccounts: 0,
    weakPasswordsCount: 0,
    oldPasswordsCount: 0,
    reusedPasswordsCount: 0,
    securityScore: 100
  });

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [folders, setFolders] = useState<Folder[]>([
    { id: 'f-personal', name: 'Personal & Work' },
    { id: 'f-dev', name: 'Developer & Cloud' },
    { id: 'f-gaming', name: 'Gaming' },
    { id: 'f-social', name: 'Social Media' }
  ]);
  const [tags, setTags] = useState<Tag[]>([
    { id: 't-critical', name: 'Critical', color: '#F04472' },
    { id: 't-frequent', name: 'Frequently Used', color: '#258BFF' },
    { id: 't-shared', name: 'Shared', color: '#804DF8' },
    { id: 't-2fa', name: '2FA Enabled', color: '#12D99B' }
  ]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    autoLockMinutes: 15,
    historyLimit: 5,
    theme: 'dark',
    screenshotsEnabled: true,
    maxRetries: 2,
    defaultDryRun: false,
    autoBackupBeforeBatch: true
  });

  // Account Selection & Batch State
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([]);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [batchState, setBatchState] = useState<BatchExecutionState | null>(null);
  const [showSummaryReport, setShowSummaryReport] = useState(false);

  const refreshVaultData = async () => {
    try {
      const accs = await api.getAccounts();
      const flds = await api.getFolders();
      const tgs = await api.getTags();
      const st = await api.getVaultStats();
      const lg = await api.getLogs();
      const setts = await api.getSettings();

      setAccounts(accs || []);

      if (flds && flds.length > 0) setFolders(flds);
      if (tgs && tgs.length > 0) setTags(tgs);
      setLogs(lg || []);
      if (setts) setSettings(setts);

      if (st) {
        setStats(st);
      } else {
        const list = accs || [];
        setStats({
          totalAccounts: list.length,
          weakPasswordsCount: list.filter((a: Account) => a.password.length < 12).length,
          oldPasswordsCount: 0,
          reusedPasswordsCount: 0,
          securityScore: 100
        });
      }
    } catch (err) {
      console.warn('Error loading vault data:', err);
    }
  };

  const loadVaultStatus = async () => {
    try {
      const init = await api.isVaultInitialized();
      const unlocked = await api.isVaultUnlocked();
      setIsInitialized(init);
      setIsUnlocked(unlocked);

      if (unlocked) {
        await refreshVaultData();
      }
    } catch {
      setIsInitialized(false);
      setIsUnlocked(false);
    } finally {
      setIsCheckingAuth(false);
    }
  };

  useEffect(() => {
    loadVaultStatus();

    const unsubscribe = api.onBatchStatusUpdate((state) => {
      setBatchState(state);
      if (state.status === 'completed' || state.status === 'stopped') {
        setShowSummaryReport(true);
        refreshVaultData();
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Auth Handlers
  const handleSetupMasterPassword = async (pass: string) => {
    const res = await api.setupMasterPassword(pass);
    if (res) {
      setIsInitialized(true);
      setIsUnlocked(true);
      await refreshVaultData();
      showToast('Master Vault initialized with AES-256-GCM encryption.');
    }
    return res;
  };

  const handleUnlockVault = async (pass: string) => {
    const res = await api.unlockVault(pass);
    if (res) {
      setIsUnlocked(true);
      await refreshVaultData();
    }
    return res;
  };

  const handleLockVault = async () => {
    await api.lockVault();
    setAccounts([]);
    setSelectedAccountIds([]);
    setIsAccountModalOpen(false);
    setEditingAccount(null);
    setIsBatchModalOpen(false);
    setIsUnlocked(false);
  };

  const handleResetVault = async () => {
    await api.resetVault();
    setAccounts([]);
    setLogs([]);
    setSelectedAccountIds([]);
    setIsAccountModalOpen(false);
    setEditingAccount(null);
    setIsBatchModalOpen(false);
    setStats({
      totalAccounts: 0,
      weakPasswordsCount: 0,
      oldPasswordsCount: 0,
      reusedPasswordsCount: 0,
      securityScore: 100
    });
    setIsInitialized(false);
    setIsUnlocked(false);
    showToast('Local vault factory-reset complete.', 'info');
  };

  // Native Desktop Inactivity Auto-Lock
  const autoLockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!isUnlocked || !settings.autoLockMinutes) return;

    const resetTimer = () => {
      if (autoLockTimerRef.current) clearTimeout(autoLockTimerRef.current);
      autoLockTimerRef.current = setTimeout(() => {
        handleLockVault();
      }, Math.max(1, settings.autoLockMinutes) * 60 * 1000);
    };

    resetTimer();
    const events: (keyof WindowEventMap)[] = ['mousemove', 'keydown', 'mousedown'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));

    return () => {
      if (autoLockTimerRef.current) clearTimeout(autoLockTimerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [isUnlocked, settings.autoLockMinutes]);

  // Desktop Keyboard Shortcuts (Alt+1..5, Ctrl+N, Ctrl+L)
  useEffect(() => {
    if (!isUnlocked) return;
    const handleShortcuts = (e: KeyboardEvent) => {
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        if (e.key === '1') { e.preventDefault(); setCurrentTab('dashboard'); }
        if (e.key === '2') { e.preventDefault(); setCurrentTab('accounts'); }
        if (e.key === '3') { e.preventDefault(); setCurrentTab('generator'); }
        if (e.key === '4') { e.preventDefault(); setCurrentTab('logs'); }
        if (e.key === '5') { e.preventDefault(); setCurrentTab('settings'); }
      } else if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        if (e.key.toLowerCase() === 'n') {
          e.preventDefault();
          setEditingAccount(null);
          setIsAccountModalOpen(true);
        } else if (e.key.toLowerCase() === 'l') {
          e.preventDefault();
          handleLockVault();
        }
      }
    };
    window.addEventListener('keydown', handleShortcuts);
    return () => window.removeEventListener('keydown', handleShortcuts);
  }, [isUnlocked]);

  // Account Selection
  const handleToggleSelectAccount = (id: string) => {
    if (selectedAccountIds.includes(id)) {
      setSelectedAccountIds(selectedAccountIds.filter((i) => i !== id));
    } else {
      setSelectedAccountIds([...selectedAccountIds, id]);
    }
  };

  const handleSelectAll = () => {
    setSelectedAccountIds(accounts.map((a) => a.id));
  };

  const handleDeselectAll = () => {
    setSelectedAccountIds([]);
  };

  // Account Operations
  const handleSaveAccount = async (acc: Account) => {
    await api.saveAccount(acc);
    await refreshVaultData();
    setIsAccountModalOpen(false);
    setEditingAccount(null);
    showToast(`Saved "${acc.name}" to encrypted vault.`);
  };

  const handleDeleteAccount = async (id: string) => {
    await api.deleteAccount(id);
    setSelectedAccountIds(selectedAccountIds.filter((i) => i !== id));
    await refreshVaultData();
    showToast('Account removed from vault.', 'info');
  };

  // Batch Automation Launcher
  const handleStartBatch = async (config: BatchConfig) => {
    setIsBatchModalOpen(false);
    setShowSummaryReport(false);
    setSelectedAccountIds(config.accountIds);
    const initialState: BatchExecutionState = {
      status: 'running',
      totalCount: config.accountIds.length,
      currentIndex: 0,
      completedAccountIds: [],
      results: [],
      liveLogs: ['Initializing Playwright browser automation engine...']
    };
    setBatchState(initialState);
    await api.startBatch(config);
  };

  // Backup & Settings Handlers
  const handleExportBackup = async () => {
    const path = await api.exportBackup();
    await refreshVaultData();
    if (path) {
      showToast('Encrypted .uvault backup exported successfully.');
    }
  };

  const handleImportBackup = async () => {
    const ok = await api.importBackup();
    if (ok) {
      await refreshVaultData();
      showToast('Vault restored from encrypted backup.');
    }
  };

  const handleUpdateSettings = async (newSetts: Partial<AppSettings>) => {
    await api.updateSettings(newSetts);
    await refreshVaultData();
    showToast('Workstation settings updated.');
  };

  // Search Filtered Accounts
  const filteredAccounts = accounts.filter((acc) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      acc.name.toLowerCase().includes(q) ||
      acc.username.toLowerCase().includes(q) ||
      acc.service.toLowerCase().includes(q)
    );
  });

  const lastActivityTime =
    logs.length > 0
      ? new Date(logs[0].timestamp).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        })
      : 'Ready';

  const latestBackupLog = logs.find(
    (l) => l.operation === 'backup_export' || l.operation === 'VAULT_BACKUP'
  );
  const lastBackupTime = latestBackupLog
    ? new Date(latestBackupLog.timestamp).toLocaleDateString([], {
        month: 'short',
        day: 'numeric'
      })
    : undefined;

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#060A15] text-[#F3F6FF] select-none">
      {/* 1. Native Desktop Title Bar */}
      <TitleBar currentTabLabel={isUnlocked ? TAB_LABELS[currentTab] : undefined} />

      {/* Initial Enclave Boot Check */}
      {isCheckingAuth && (
        <div className="flex-1 aegis-shell-bg flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-[#A5B1CE]">
            <Shield className="w-8 h-8 text-[#258BFF] animate-pulse" />
            <span className="text-xs font-mono tracking-wider">Initializing AES-256-GCM Enclave...</span>
          </div>
        </div>
      )}

      {/* Master Password Unlock / Setup Screen */}
      {!isCheckingAuth && (!isUnlocked || !isInitialized) && (
        <MasterPasswordModal
          isInitialized={isInitialized}
          onUnlock={handleUnlockVault}
          onSetup={handleSetupMasterPassword}
          onResetVault={handleResetVault}
        />
      )}

      {/* 2. Main Workstation Shell */}
      {!isCheckingAuth && isUnlocked && isInitialized && (
        <div className="flex flex-1 overflow-hidden">
          {/* Left Sidebar (248px) */}
          <Sidebar
            currentTab={currentTab}
            onSelectTab={setCurrentTab}
            onLockVault={handleLockVault}
            lastActivityTime={lastActivityTime}
            accountsCount={accounts.length}
            logsCount={logs.length}
            onOpenBatchChanger={() => {
              if (selectedAccountIds.length === 0) {
                setSelectedAccountIds(accounts.map((a) => a.id));
              }
              setIsBatchModalOpen(true);
            }}
          />

          {/* Right Main Column (Topbar + Dynamic Views + Footer) */}
          <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
            <Topbar
              searchQuery={searchQuery}
              onSearchChange={(q) => {
                setSearchQuery(q);
                if (q && currentTab !== 'accounts' && currentTab !== 'dashboard') {
                  setCurrentTab('accounts');
                }
              }}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
              onOpenSettings={() => setCurrentTab('settings')}
              onQuickAddAccount={() => {
                setEditingAccount(null);
                setIsAccountModalOpen(true);
              }}
              stats={stats}
              logs={logs}
            />

            {/* Dynamic View Workspace */}
            <main className="flex-1 overflow-hidden relative min-w-0 aegis-app-bg">
              {currentTab === 'dashboard' && (
                <DashboardView
                  stats={stats}
                  accounts={filteredAccounts}
                  lastBackupTime={lastBackupTime}
                  onOpenBatchChanger={() => {
                    if (selectedAccountIds.length === 0) {
                      setSelectedAccountIds(accounts.map((a) => a.id));
                    }
                    setIsBatchModalOpen(true);
                  }}
                  onNavigateToAccounts={() => setCurrentTab('accounts')}
                  onQuickAddAccount={() => {
                    setEditingAccount(null);
                    setIsAccountModalOpen(true);
                  }}
                  onOpenGenerator={() => setCurrentTab('generator')}
                  onOpenActivity={() => setCurrentTab('logs')}
                  onOpenSettings={() => setCurrentTab('settings')}
                  onExportBackup={handleExportBackup}
                  onEditAccount={(acc) => {
                    setEditingAccount(acc);
                    setIsAccountModalOpen(true);
                  }}
                  onDeleteAccount={(acc) => handleDeleteAccount(acc.id)}
                  onOpenAccountSession={(id) => api.openAccountSession(id)}
                  onViewHistory={() => setCurrentTab('logs')}
                  onCopyFeedback={(msg) => showToast(msg, 'info')}
                />
              )}

              {currentTab === 'accounts' && (
                <AccountManagerView
                  accounts={filteredAccounts}
                  folders={folders}
                  tags={tags}
                  selectedAccountIds={selectedAccountIds}
                  onToggleSelectAccount={handleToggleSelectAccount}
                  onSelectAll={handleSelectAll}
                  onDeselectAll={handleDeselectAll}
                  onSaveAccount={handleSaveAccount}
                  onDeleteAccount={handleDeleteAccount}
                  onOpenBatchChanger={() => setIsBatchModalOpen(true)}
                  onGetAccountHistory={(id) => api.getAccountHistory(id)}
                  onOpenAccountSession={(id) => api.openAccountSession(id)}
                />
              )}

              {currentTab === 'generator' && <PasswordGeneratorView />}

              {currentTab === 'logs' && <AuditLogsView logs={logs} />}

              {currentTab === 'settings' && (
                <SettingsView
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  onExportBackup={handleExportBackup}
                  onImportBackup={handleImportBackup}
                  onLockVault={handleLockVault}
                  onResetVault={handleResetVault}
                />
              )}
            </main>

            <Footer />
          </div>
        </div>
      )}

      {/* Account Add / Edit Modal */}
      {isAccountModalOpen && (
        <AccountModal
          account={editingAccount}
          folders={folders}
          tags={tags}
          onSave={handleSaveAccount}
          onClose={() => {
            setIsAccountModalOpen(false);
            setEditingAccount(null);
          }}
        />
      )}

      {/* Batch Configuration 4-Stage Console Modal */}
      {isBatchModalOpen && (
        <BatchChangerModal
          selectedAccounts={accounts.filter((a) => selectedAccountIds.includes(a.id))}
          allAccounts={accounts}
          onStartBatch={handleStartBatch}
          onCheckPasswordReuse={(accId, pass) => api.checkPasswordReuse(accId, pass)}
          onClose={() => setIsBatchModalOpen(false)}
          onAddFirstAccount={() => {
            setIsBatchModalOpen(false);
            setEditingAccount(null);
            setIsAccountModalOpen(true);
          }}
        />
      )}

      {/* Active Batch Automation Progress Drawer */}
      {batchState && (batchState.status === 'running' || batchState.status === 'paused') && (
        <BatchProgressDrawer
          state={batchState}
          onPause={() => api.pauseBatch()}
          onResume={() => api.resumeBatch('resume')}
          onEmergencyStop={() => api.emergencyStopBatch()}
        />
      )}

      {/* Interactive 2FA / CAPTCHA / Manual Assist Prompt Modal */}
      {batchState?.requires2FA && (
        <TwoFactorPromptModal
          challenge={batchState.requires2FA}
          onResume={(action) => api.resumeBatch(action)}
          onAutoFillNow={() => api.autoFillNow()}
        />
      )}

      {/* Final Execution Summary Report */}
      {showSummaryReport && batchState && (
        <FinalSummaryReport
          results={batchState.results}
          startTime={batchState.startTime}
          endTime={batchState.endTime}
          onClose={() => {
            setShowSummaryReport(false);
            setBatchState(null);
          }}
        />
      )}

      {/* Workstation Toast Notification */}
      {toast && (
        <div className="fixed bottom-12 right-5 z-50 aegis-card-elevated rounded-xl px-4 py-3 shadow-modal flex items-center gap-3 animate-fade-in">
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#12D99B] shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#258BFF] shrink-0" />
          )}
          <span className="text-xs font-medium text-[#F3F6FF]">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-[#6E7FA3] hover:text-[#F3F6FF] p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
