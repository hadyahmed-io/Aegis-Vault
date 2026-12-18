import React, { useState, useEffect, useMemo } from 'react';
import {
  Account,
  Folder,
  Tag,
  PasswordHistoryEntry,
  getServiceMetadata
} from '../../types';
import { AccountModal } from './AccountModal';
import {
  BrandAvatar,
  StatusBadge,
  PasswordStrengthIndicator,
  EmptyState,
  ConfirmationModal,
  DropdownMenu
} from '../ui/primitives';
import {
  Plus,
  Trash2,
  Edit3,
  History,
  KeyRound,
  Folder as FolderIcon,
  Tag as TagIcon,
  CheckSquare,
  Square,
  RefreshCw,
  ExternalLink,
  Clock,
  Eye,
  EyeOff,
  Copy,
  Check,
  LayoutList,
  LayoutGrid,
  Globe,
  X,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';

interface AccountManagerViewProps {
  accounts: Account[];
  folders: Folder[];
  tags: Tag[];
  selectedAccountIds: string[];
  onToggleSelectAccount: (id: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onSaveAccount: (acc: Account) => Promise<void>;
  onDeleteAccount: (id: string) => Promise<void>;
  onOpenBatchChanger: () => void;
  onGetAccountHistory: (id: string) => Promise<PasswordHistoryEntry[]>;
  onOpenAccountSession: (id: string) => Promise<boolean>;
  autoOpenNewModal?: boolean;
  onClearAutoOpenNewModal?: () => void;
}

type HealthFilter = 'all' | 'weak' | 'reused' | 'old' | 'action';

export const AccountManagerView: React.FC<AccountManagerViewProps> = ({
  accounts,
  folders,
  tags,
  selectedAccountIds,
  onToggleSelectAccount,
  onSelectAll,
  onDeselectAll,
  onSaveAccount,
  onDeleteAccount,
  onOpenBatchChanger,
  onGetAccountHistory,
  onOpenAccountSession,
  autoOpenNewModal,
  onClearAutoOpenNewModal
}) => {
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [healthFilter, setHealthFilter] = useState<HealthFilter>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [accountToDelete, setAccountToDelete] = useState<Account | null>(null);
  const [activeHistoryAccount, setActiveHistoryAccount] = useState<Account | null>(null);
  const [historyEntries, setHistoryEntries] = useState<PasswordHistoryEntry[]>([]);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sessionOpeningId, setSessionOpeningId] = useState<string | null>(null);

  useEffect(() => {
    if (autoOpenNewModal) {
      setEditingAccount(null);
      setIsModalOpen(true);
      onClearAutoOpenNewModal?.();
    }
  }, [autoOpenNewModal, onClearAutoOpenNewModal]);

  // Identify reused passwords across accounts
  const duplicatePasswords = useMemo(() => {
    const counts = new Map<string, number>();
    for (const acc of accounts) {
      counts.set(acc.password, (counts.get(acc.password) || 0) + 1);
    }
    const dupes = new Set<string>();
    counts.forEach((count, pass) => {
      if (count > 1) dupes.add(pass);
    });
    return dupes;
  }, [accounts]);

  const ninetyDaysMs = 90 * 86400000;

  const matchesHealthFilter = (acc: Account, hf: HealthFilter) => {
    if (hf === 'all') return true;
    if (hf === 'weak') return acc.password.length < 12;
    if (hf === 'reused') return duplicatePasswords.has(acc.password);
    if (hf === 'old') return Date.now() - new Date(acc.lastPasswordChange).getTime() > ninetyDaysMs;
    if (hf === 'action') return acc.status === 'requires_action' || acc.status === 'failed';
    return true;
  };

  const healthCounts = useMemo(
    () => ({
      all: accounts.length,
      weak: accounts.filter((a) => a.password.length < 12).length,
      reused: accounts.filter((a) => duplicatePasswords.has(a.password)).length,
      old: accounts.filter((a) => Date.now() - new Date(a.lastPasswordChange).getTime() > ninetyDaysMs).length,
      action: accounts.filter((a) => a.status === 'requires_action' || a.status === 'failed').length
    }),
    [accounts, duplicatePasswords]
  );

  const filteredAccounts = accounts.filter((acc) => {
    if (selectedFolder === '__custom__') {
      if (acc.service !== 'generic') return false;
    } else if (selectedFolder && acc.folderId !== selectedFolder) {
      return false;
    }
    if (selectedTag && !acc.tags.includes(selectedTag)) return false;
    if (!matchesHealthFilter(acc, healthFilter)) return false;
    return true;
  });

  const customWebsitesCount = accounts.filter((a) => a.service === 'generic').length;

  const handleEdit = (acc: Account) => {
    setEditingAccount(acc);
    setIsModalOpen(true);
  };

  const handleOpenHistory = async (acc: Account) => {
    setActiveHistoryAccount(acc);
    const hist = await onGetAccountHistory(acc.id);
    setHistoryEntries(hist);
  };

  const handleLaunchSession = async (acc: Account) => {
    setSessionOpeningId(acc.id);
    try {
      await onOpenAccountSession(acc.id);
    } finally {
      setTimeout(() => setSessionOpeningId(null), 1200);
    }
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyPassword = (acc: Account) => {
    navigator.clipboard.writeText(acc.password);
    setCopiedId(acc.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getFolderName = (folderId: string) => {
    return folders.find((f) => f.id === folderId)?.name || 'Personal & Work';
  };

  const getStatusBadge = (acc: Account) => {
    switch (acc.status) {
      case 'synced':
        return <StatusBadge variant="success" label="Synced" dot />;
      case 'requires_action':
        return <StatusBadge variant="warning" label="Manual Action" dot />;
      case 'failed':
        return <StatusBadge variant="danger" label="Failed" dot />;
      default:
        return <StatusBadge variant="neutral" label="Pending" dot />;
    }
  };

  const allSelected =
    filteredAccounts.length > 0 &&
    filteredAccounts.every((a) => selectedAccountIds.includes(a.id));

  const hasActiveFilters = Boolean(selectedFolder || selectedTag || healthFilter !== 'all');

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left Filtering Panel */}
      <aside className="w-60 bg-[#080D1C]/85 border-r border-[#1E2C4F] p-4 space-y-6 overflow-y-auto shrink-0 select-none">
        {/* Categories / Folders */}
        <div>
          <div className="px-2 pb-2 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6E7FA3] flex items-center gap-1.5">
              <FolderIcon className="w-3 h-3 text-[#258BFF]" />
              <span>Categories</span>
            </span>
          </div>

          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => setSelectedFolder(null)}
              className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-all ${
                selectedFolder === null
                  ? 'bg-[#151D34] text-[#F3F6FF] font-semibold border border-[#283A66] shadow-sm'
                  : 'text-[#A5B1CE] hover:text-[#F3F6FF] hover:bg-[#11182C] font-medium border border-transparent'
              }`}
            >
              <span>All Accounts</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#0A1020] text-[#6E7FA3]">
                {accounts.length}
              </span>
            </button>

            {folders.map((f) => {
              const count = accounts.filter((a) => a.folderId === f.id).length;
              const isSel = selectedFolder === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFolder(f.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-all ${
                    isSel
                      ? 'bg-[#151D34] text-[#F3F6FF] font-semibold border border-[#283A66] shadow-sm'
                      : 'text-[#A5B1CE] hover:text-[#F3F6FF] hover:bg-[#11182C] font-medium border border-transparent'
                  }`}
                >
                  <span className="truncate">{f.name}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#0A1020] text-[#6E7FA3]">
                    {count}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSelectedFolder('__custom__')}
              className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-all ${
                selectedFolder === '__custom__'
                  ? 'bg-[#151D34] text-[#F3F6FF] font-semibold border border-[#283A66] shadow-sm'
                  : 'text-[#A5B1CE] hover:text-[#F3F6FF] hover:bg-[#11182C] font-medium border border-transparent'
              }`}
            >
              <span className="flex items-center gap-1.5 truncate">
                <Globe className="w-3.5 h-3.5 text-[#18D5EE]" />
                <span>Custom Websites</span>
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#0A1020] text-[#6E7FA3]">
                {customWebsitesCount}
              </span>
            </button>
          </div>
        </div>

        {/* Security Tags */}
        <div>
          <div className="px-2 pb-2 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6E7FA3] flex items-center gap-1.5">
              <TagIcon className="w-3 h-3 text-[#804DF8]" />
              <span>Security Tags</span>
            </span>
            {selectedTag && (
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                className="text-[10px] text-[#258BFF] hover:underline"
              >
                Reset
              </button>
            )}
          </div>

          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-all ${
                selectedTag === null
                  ? 'bg-[#151D34] text-[#F3F6FF] font-semibold border border-[#283A66] shadow-sm'
                  : 'text-[#A5B1CE] hover:text-[#F3F6FF] hover:bg-[#11182C] font-medium border border-transparent'
              }`}
            >
              <span>All Tags</span>
              <span className="text-[10px] font-mono text-[#6E7FA3]">{tags.length}</span>
            </button>

            {tags.map((t) => {
              const isSel = selectedTag === t.id;
              const tagCount = accounts.filter((a) => a.tags.includes(t.id)).length;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTag(isSel ? null : t.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-all ${
                    isSel
                      ? 'bg-[#151D34] text-[#F3F6FF] font-semibold border border-[#283A66] shadow-sm'
                      : 'text-[#A5B1CE] hover:text-[#F3F6FF] hover:bg-[#11182C] font-medium border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: t.color }}
                    />
                    <span className="truncate">{t.name}</span>
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#0A1020] text-[#6E7FA3]">
                    {tagCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Accounts Workspace */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Action & Security Health Control Bar */}
        <div className="px-6 py-3.5 bg-[#080D1C]/70 border-b border-[#1E2C4F] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={allSelected ? onDeselectAll : onSelectAll}
              className="px-3 py-1.5 rounded-lg aegis-btn-secondary text-xs font-medium flex items-center gap-2"
            >
              {allSelected ? (
                <CheckSquare className="w-3.5 h-3.5 text-[#258BFF]" />
              ) : (
                <Square className="w-3.5 h-3.5 text-[#6E7FA3]" />
              )}
              <span>{allSelected ? 'Clear Selection' : 'Select All'}</span>
            </button>

            {/* Security Health Quick-Filter Segmented Bar */}
            <div className="hidden md:flex items-center bg-[#0A1020] p-1 rounded-xl border border-[#1E2C4F] gap-0.5">
              {(
                [
                  { id: 'all', label: 'All', count: healthCounts.all, alert: false },
                  { id: 'weak', label: 'Weak', count: healthCounts.weak, alert: true },
                  { id: 'reused', label: 'Reused', count: healthCounts.reused, alert: true },
                  { id: 'old', label: '> 90d', count: healthCounts.old, alert: false },
                  { id: 'action', label: 'Needs Action', count: healthCounts.action, alert: false }
                ] as const
              ).map((item) => {
                const active = healthFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setHealthFilter(item.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1.5 transition-all ${
                      active
                        ? 'bg-[#192440] text-[#F3F6FF] border border-[#283A66] shadow-sm'
                        : 'text-[#6E7FA3] hover:text-[#A5B1CE] border border-transparent'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.count > 0 && item.id !== 'all' && (
                      <span
                        className={`px-1 rounded text-[10px] font-mono ${
                          item.alert
                            ? 'bg-[#F04472]/15 text-[#F04472]'
                            : 'bg-[#151D34] text-[#A5B1CE]'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <span className="text-xs text-[#A5B1CE]">
              Showing <strong className="text-[#F3F6FF] font-semibold">{filteredAccounts.length}</strong>{' '}
              account(s)
              {selectedAccountIds.length > 0 && (
                <>
                  {' '}
                  • <strong className="text-[#18D5EE] font-semibold">{selectedAccountIds.length} selected</strong>
                </>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {/* View Mode Toggle (List default / Grid) */}
            <div className="flex items-center bg-[#0A1020] p-0.5 rounded-lg border border-[#1E2C4F]">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#151D34] text-[#F3F6FF] shadow-sm'
                    : 'text-[#6E7FA3] hover:text-[#A5B1CE]'
                }`}
                title="List View"
              >
                <LayoutList className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#151D34] text-[#F3F6FF] shadow-sm'
                    : 'text-[#6E7FA3] hover:text-[#A5B1CE]'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
            </div>

            {selectedAccountIds.length > 0 && (
              <button
                type="button"
                onClick={onOpenBatchChanger}
                className="px-3.5 py-1.5 rounded-xl btn-purple-glow text-xs font-semibold flex items-center gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Batch Change ({selectedAccountIds.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setEditingAccount(null);
                setIsModalOpen(true);
              }}
              className="px-3.5 py-1.5 rounded-xl aegis-btn-primary text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Account</span>
            </button>
          </div>
        </div>

        {/* Accounts Collection Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredAccounts.length === 0 ? (
            <EmptyState
              icon={<KeyRound className="w-5 h-5" />}
              title={
                accounts.length === 0
                  ? 'Your Accounts Vault is Empty'
                  : 'No Matching Accounts Found'
              }
              description={
                accounts.length === 0
                  ? 'Add your first account to encrypt credentials locally with AES-256-GCM and automate password updates.'
                  : 'No accounts match the currently selected category, tag, health filter, or search query.'
              }
              actionLabel="Add Account"
              onAction={() => {
                setEditingAccount(null);
                setIsModalOpen(true);
              }}
              secondaryActionLabel={hasActiveFilters ? 'Reset Filters' : undefined}
              onSecondaryAction={
                hasActiveFilters
                  ? () => {
                      setSelectedFolder(null);
                      setSelectedTag(null);
                      setHealthFilter('all');
                    }
                  : undefined
              }
            />
          ) : viewMode === 'list' ? (
            /* DEFAULT LIST VIEW */
            <div className="space-y-2.5 max-w-[1400px] mx-auto">
              {filteredAccounts.map((acc) => {
                const isSelected = selectedAccountIds.includes(acc.id);
                const meta = getServiceMetadata(acc.service);
                const isRevealed = !!revealedIds[acc.id];
                const isReused = duplicatePasswords.has(acc.password);
                const passwordAgeDays = Math.max(
                  0,
                  Math.floor(
                    (Date.now() - new Date(acc.lastPasswordChange).getTime()) / 86400000
                  )
                );

                return (
                  <div
                    key={acc.id}
                    className={`aegis-card-interactive rounded-xl px-4 py-3 flex items-center justify-between gap-4 ${
                      isSelected ? 'border-[#258BFF]/60 shadow-[0_0_0_1px_rgba(37,139,255,0.2)]' : ''
                    }`}
                  >
                    {/* Left: Checkbox + BrandAvatar + Service & Username */}
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onToggleSelectAccount(acc.id)}
                        className="text-[#6E7FA3] hover:text-[#258BFF] transition-colors shrink-0"
                        title={isSelected ? 'Deselect account' : 'Select account'}
                      >
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-[#258BFF]" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>

                      <BrandAvatar service={acc.service} size="md" />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-semibold text-xs text-[#F3F6FF] truncate">
                            {acc.name}
                          </h4>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#0A1020] text-[#A5B1CE] border border-[#1E2C4F]">
                            {meta.label}
                          </span>
                          {isReused && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#F04472]/12 text-[#F04472] border border-[#F04472]/30">
                              <AlertTriangle className="w-2.5 h-2.5" />
                              Reused
                            </span>
                          )}
                          <span className="hidden md:inline-block text-[10px] text-[#6E7FA3]">
                            • {getFolderName(acc.folderId)}
                          </span>
                        </div>
                        <p className="text-xs text-[#A5B1CE] font-mono mt-0.5 truncate">
                          {acc.username}
                        </p>
                      </div>
                    </div>

                    {/* Center: Masked Password Field + Strength + Age + Status */}
                    <div className="flex items-center gap-4 shrink-0">
                      {/* Masked Password Pill */}
                      <div className="flex items-center gap-1.5 bg-[#0A1020] border border-[#1E2C4F] rounded-lg px-2.5 py-1.5">
                        <span className="font-mono text-xs text-[#F3F6FF] select-all min-w-[96px]">
                          {isRevealed ? acc.password : '••••••••••••'}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleReveal(acc.id)}
                          className="text-[#6E7FA3] hover:text-[#F3F6FF] p-0.5 transition-colors"
                          title={isRevealed ? 'Hide Password' : 'Reveal Password'}
                        >
                          {isRevealed ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyPassword(acc)}
                          className="text-[#6E7FA3] hover:text-[#258BFF] p-0.5 transition-colors"
                          title="Copy Password"
                        >
                          {copiedId === acc.id ? (
                            <Check className="w-3.5 h-3.5 text-[#12D99B]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      {/* Strength Bar */}
                      <div className="hidden xl:block">
                        <PasswordStrengthIndicator password={acc.password} compact />
                      </div>

                      {/* Age */}
                      <div className="text-right hidden lg:block w-20">
                        <div className="text-[11px] font-medium text-[#A5B1CE] flex items-center justify-end gap-1">
                          <Clock className="w-3 h-3 text-[#6E7FA3]" />
                          <span>{passwordAgeDays === 0 ? 'Today' : `${passwordAgeDays}d`}</span>
                        </div>
                        <div className="text-[10px] text-[#6E7FA3]">
                          {new Date(acc.lastPasswordChange).toLocaleDateString()}
                        </div>
                      </div>

                      {/* Status */}
                      <div className="hidden sm:block">{getStatusBadge(acc)}</div>

                      {/* Browser Session Quick Button */}
                      <button
                        type="button"
                        onClick={() => handleLaunchSession(acc)}
                        className="px-2.5 py-1.5 rounded-lg aegis-btn-secondary text-xs font-medium text-[#A5B1CE] hover:text-[#F3F6FF] flex items-center gap-1.5"
                        title="Open persistent Chromium session for this account"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-[#18D5EE]" />
                        <span className="hidden md:inline">
                          {sessionOpeningId === acc.id ? 'Opening...' : 'Session'}
                        </span>
                      </button>

                      {/* Compact Overflow Menu */}
                      <DropdownMenu
                        items={[
                          {
                            label: 'Edit Account',
                            icon: <Edit3 className="w-3.5 h-3.5 text-[#258BFF]" />,
                            onClick: () => handleEdit(acc)
                          },
                          {
                            label: 'Password History',
                            icon: <History className="w-3.5 h-3.5 text-[#804DF8]" />,
                            onClick: () => handleOpenHistory(acc)
                          },
                          {
                            label: 'Open Browser Session',
                            icon: <ExternalLink className="w-3.5 h-3.5 text-[#12D99B]" />,
                            onClick: () => handleLaunchSession(acc)
                          },
                          {
                            label: 'Delete Account',
                            icon: <Trash2 className="w-3.5 h-3.5" />,
                            variant: 'danger',
                            onClick: () => setAccountToDelete(acc)
                          }
                        ]}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* GRID VIEW */
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 max-w-[1400px] mx-auto">
              {filteredAccounts.map((acc) => {
                const isSelected = selectedAccountIds.includes(acc.id);
                const meta = getServiceMetadata(acc.service);
                const isRevealed = !!revealedIds[acc.id];
                const passwordAgeDays = Math.max(
                  0,
                  Math.floor(
                    (Date.now() - new Date(acc.lastPasswordChange).getTime()) / 86400000
                  )
                );

                return (
                  <div
                    key={acc.id}
                    className={`aegis-card-interactive rounded-xl p-4 flex flex-col justify-between gap-4 ${
                      isSelected ? 'border-[#258BFF]/60 shadow-[0_0_0_1px_rgba(37,139,255,0.2)]' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => onToggleSelectAccount(acc.id)}
                          className="text-[#6E7FA3] hover:text-[#258BFF] transition-colors shrink-0"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-[#258BFF]" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                        <BrandAvatar service={acc.service} size="md" />
                        <div className="min-w-0">
                          <h4 className="font-semibold text-xs text-[#F3F6FF] truncate">
                            {acc.name}
                          </h4>
                          <p className="text-[11px] text-[#6E7FA3] truncate">{meta.label}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        {getStatusBadge(acc)}
                        <DropdownMenu
                          items={[
                            {
                              label: 'Edit Account',
                              icon: <Edit3 className="w-3.5 h-3.5 text-[#258BFF]" />,
                              onClick: () => handleEdit(acc)
                            },
                            {
                              label: 'Password History',
                              icon: <History className="w-3.5 h-3.5 text-[#804DF8]" />,
                              onClick: () => handleOpenHistory(acc)
                            },
                            {
                              label: 'Delete Account',
                              icon: <Trash2 className="w-3.5 h-3.5" />,
                              variant: 'danger',
                              onClick: () => setAccountToDelete(acc)
                            }
                          ]}
                        />
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <div className="text-xs font-mono text-[#A5B1CE] truncate bg-[#0A1020] px-3 py-1.5 rounded-lg border border-[#1E2C4F]">
                        {acc.username}
                      </div>

                      <div className="flex items-center justify-between bg-[#0A1020] border border-[#1E2C4F] rounded-lg px-3 py-1.5">
                        <span className="font-mono text-xs text-[#F3F6FF] truncate">
                          {isRevealed ? acc.password : '••••••••••••'}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleReveal(acc.id)}
                            className="text-[#6E7FA3] hover:text-[#F3F6FF] p-0.5"
                          >
                            {isRevealed ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyPassword(acc)}
                            className="text-[#6E7FA3] hover:text-[#258BFF] p-0.5"
                          >
                            {copiedId === acc.id ? (
                              <Check className="w-3.5 h-3.5 text-[#12D99B]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <PasswordStrengthIndicator password={acc.password} showEntropy={false} />
                    </div>

                    <div className="pt-2.5 border-t border-[#1E2C4F] flex items-center justify-between text-[11px] text-[#6E7FA3]">
                      <span>Rotated {passwordAgeDays === 0 ? 'today' : `${passwordAgeDays}d ago`}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleLaunchSession(acc)}
                          className="px-2 py-1 rounded aegis-btn-secondary flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3 text-[#18D5EE]" />
                          <span>Session</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEdit(acc)}
                          className="px-2 py-1 rounded aegis-btn-secondary"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Account Modal */}
      {isModalOpen && (
        <AccountModal
          account={editingAccount}
          folders={folders}
          tags={tags}
          onSave={onSaveAccount}
          onClose={() => setIsModalOpen(false)}
        />
      )}

      {/* Delete Account Confirmation Modal */}
      {accountToDelete && (
        <ConfirmationModal
          title={`Delete "${accountToDelete.name}"?`}
          subtitle={`${getServiceMetadata(accountToDelete.service).label} (${accountToDelete.username})`}
          description="This action permanently removes the account credentials and its encrypted password history from your local vault. This cannot be undone unless you restore from a backup."
          confirmLabel="Delete Account"
          variant="danger"
          onConfirm={async () => {
            const id = accountToDelete.id;
            setAccountToDelete(null);
            await onDeleteAccount(id);
          }}
          onCancel={() => setAccountToDelete(null)}
        />
      )}

      {/* Password History Modal */}
      {activeHistoryAccount && (
        <div className="fixed inset-0 z-50 bg-[#060A15]/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-md aegis-card-elevated rounded-2xl shadow-modal overflow-hidden animate-scale-in">
            <div className="px-5 py-4 border-b border-[#1E2C4F] bg-[#080D1C]/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BrandAvatar service={activeHistoryAccount.service} size="sm" />
                <div>
                  <h3 className="font-bold text-xs text-[#F3F6FF]">
                    Encrypted Password History
                  </h3>
                  <p className="text-[11px] text-[#A5B1CE]">{activeHistoryAccount.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveHistoryAccount(null)}
                className="p-1.5 rounded-lg text-[#6E7FA3] hover:text-[#F3F6FF] hover:bg-[#151D34]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3.5 rounded-xl bg-[#0A1020] border border-[#1E2C4F] flex items-center justify-between text-xs">
                <div>
                  <div className="text-[#A5B1CE]">Stored Historical Keys</div>
                  <div className="text-[11px] text-[#6E7FA3] mt-0.5">
                    Last rotated {new Date(activeHistoryAccount.lastPasswordChange).toLocaleString()}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#804DF8]/15 border border-[#804DF8]/35 text-[#B794FF] font-mono font-semibold">
                  {historyEntries.length}
                </span>
              </div>

              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6E7FA3] mb-2">
                  Rotation Records (AES-256-GCM)
                </div>

                {historyEntries.length === 0 ? (
                  <div className="py-8 text-center rounded-xl border border-dashed border-[#1E2C4F] text-xs text-[#6E7FA3]">
                    No previous password rotations recorded for this account yet.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {historyEntries.map((h, i) => (
                      <div
                        key={h.id}
                        className="p-3 rounded-xl bg-[#0A1020] border border-[#1E2C4F] flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#12D99B]" />
                          <span className="font-mono text-[#F3F6FF]">
                            Rotation #{historyEntries.length - i}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-[#A5B1CE]">
                          {new Date(h.changedAt).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#1E2C4F] flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveHistoryAccount(null)}
                  className="px-4 py-2 rounded-xl aegis-btn-secondary text-xs font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
