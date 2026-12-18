import React, { useState } from 'react';
import { VaultStats, Account } from '../../types';
import { HeroBanner } from './HeroBanner';
import { StatsCards } from './StatsCards';
import { QuickAccess } from './QuickAccess';
import { AccountSecurityTable } from './AccountSecurityTable';
import { AccountDetailModal } from './AccountDetailModal';

interface DashboardViewProps {
  stats: VaultStats;
  accounts: Account[];
  lastBackupTime?: string;
  onOpenBatchChanger: () => void;
  onNavigateToAccounts: () => void;
  onQuickAddAccount?: () => void;
  onOpenGenerator?: () => void;
  onOpenActivity?: () => void;
  onOpenSettings?: () => void;
  onExportBackup?: () => void;
  onEditAccount?: (account: Account) => void;
  onDeleteAccount?: (account: Account) => void;
  onOpenAccountSession?: (id: string) => void;
  onViewHistory?: (account: Account) => void;
  onCopyFeedback: (message: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  accounts,
  lastBackupTime,
  onOpenBatchChanger,
  onNavigateToAccounts,
  onQuickAddAccount,
  onOpenGenerator,
  onOpenActivity,
  onOpenSettings,
  onExportBackup,
  onEditAccount,
  onDeleteAccount,
  onOpenAccountSession,
  onViewHistory,
  onCopyFeedback
}) => {
  const [detailAccount, setDetailAccount] = useState<Account | null>(null);

  return (
    <div className="h-full overflow-y-auto px-5 py-4 space-y-4">
      {/* 1. Hero Atmospheric Banner */}
      <HeroBanner
        score={stats.securityScore}
        totalAccounts={accounts.length}
        weakCount={stats.weakPasswordsCount}
        reusedCount={stats.reusedPasswordsCount}
        onOpenBatchChanger={onOpenBatchChanger}
        onAddAccount={onQuickAddAccount || onNavigateToAccounts}
      />

      {/* 2. Four Security & Health Metrics Cards */}
      <StatsCards
        totalAccounts={accounts.length}
        weakCount={stats.weakPasswordsCount}
        oldCount={stats.oldPasswordsCount}
        reusedCount={stats.reusedPasswordsCount}
        onNavigateToAccounts={onNavigateToAccounts}
      />

      {/* 3. Lower Section: Quick Access + Account Overview Table */}
      <div className="flex flex-col lg:flex-row items-start gap-4 w-full">
        <QuickAccess
          onOpenGenerator={onOpenGenerator || onNavigateToAccounts}
          onOpenActivity={onOpenActivity || onNavigateToAccounts}
          onOpenSettings={onOpenSettings || onNavigateToAccounts}
          onExportBackup={onExportBackup}
          lastBackupTime={lastBackupTime}
        />

        <div className="flex-1 min-w-0 w-full">
          <AccountSecurityTable
            accounts={accounts}
            onViewDetails={(acc) => setDetailAccount(acc)}
            onViewAll={onNavigateToAccounts}
            onAddAccount={onQuickAddAccount}
            onEditAccount={onEditAccount}
            onDeleteAccount={onDeleteAccount}
            onOpenSession={onOpenAccountSession}
            onViewHistory={onViewHistory}
            onCopyFeedback={onCopyFeedback}
          />
        </div>
      </div>

      {/* Account Security Preview Modal */}
      {detailAccount && (
        <AccountDetailModal
          account={detailAccount}
          onClose={() => setDetailAccount(null)}
          onEdit={onEditAccount}
          onOpenSession={onOpenAccountSession}
          onCopyFeedback={onCopyFeedback}
        />
      )}
    </div>
  );
};
