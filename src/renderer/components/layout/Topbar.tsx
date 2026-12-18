import React, { useRef, useEffect, useState, useMemo } from 'react';
import { VaultStats, AuditLog } from '../../types';
import {
  Search,
  ShieldCheck,
  AlertTriangle,
  Download,
  Upload,
  Bell,
  Settings,
  X,
  CheckCircle2,
  Info,
  Plus
} from 'lucide-react';

interface TopbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onExportBackup: () => void;
  onImportBackup: () => void;
  onOpenSettings: () => void;
  onQuickAddAccount: () => void;
  stats: VaultStats;
  logs: AuditLog[];
}

export const Topbar: React.FC<TopbarProps> = ({
  searchQuery,
  onSearchChange,
  onExportBackup,
  onImportBackup,
  onOpenSettings,
  onQuickAddAccount,
  stats,
  logs
}) => {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [acknowledgedCount, setAcknowledgedCount] = useState(0);
  const notifRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcut Ctrl + K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Click outside to close notifications
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifications]);

  // Dynamic security feed computed strictly from real vault telemetry and logs
  const telemetryItems = useMemo(() => {
    const items: {
      id: string;
      title: string;
      desc: string;
      time: string;
      type: 'success' | 'warning' | 'info';
    }[] = [
      {
        id: 'enclave',
        title: 'Local Enclave Protected',
        desc: `All ${stats.totalAccounts} vault record(s) secured with AES-256-GCM.`,
        time: 'Live',
        type: 'success'
      }
    ];

    if (stats.weakPasswordsCount > 0 || stats.reusedPasswordsCount > 0 || stats.oldPasswordsCount > 0) {
      items.push({
        id: 'posture-advisory',
        title: 'Credential Hardening Advised',
        desc: `${stats.weakPasswordsCount} weak, ${stats.reusedPasswordsCount} reused, ${stats.oldPasswordsCount} aged (>90d) detected.`,
        time: 'Audit',
        type: 'warning'
      });
    }

    for (const log of logs.slice(0, 3)) {
      items.push({
        id: log.id,
        title: log.accountName ? `${log.operation} • ${log.accountName}` : log.operation,
        desc: log.details,
        time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: log.status === 'success' ? 'success' : log.status === 'warning' || log.status === 'failure' ? 'warning' : 'info'
      });
    }

    return items;
  }, [stats, logs]);

  const unreadCount = Math.max(0, telemetryItems.length - acknowledgedCount);
  const isOptimal = stats.securityScore >= 80;

  return (
    <header className="h-[74px] bg-[#060A15]/95 backdrop-blur-md border-b border-[#1A2644] px-6 flex items-center justify-between gap-4 z-30 select-none shrink-0">
      {/* Left: Search Field */}
      <div className="relative w-full max-w-[500px]">
        <Search className="w-4 h-4 text-[#6E7FA3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          ref={searchInputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search accounts, usernames, or services..."
          className="w-full aegis-input rounded-xl pl-10 pr-20 py-2.5 text-xs shadow-inner"
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E7FA3] hover:text-[#F3F6FF] p-0.5"
            title="Clear"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <kbd className="hidden sm:inline-block absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono text-[#6E7FA3] bg-[#151D34] border border-[#223257] rounded">
            Ctrl + K
          </kbd>
        )}
      </div>

      {/* Right: Security Status Pill + Toolbar Actions */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Quick Add Account Button */}
        <button
          type="button"
          onClick={onQuickAddAccount}
          className="px-3.5 py-2 rounded-xl aegis-btn-primary text-xs font-semibold flex items-center gap-1.5"
          title="Add New Account (Ctrl + N)"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">New Account</span>
        </button>

        {/* Security Status Indicator */}
        <div
          className={`hidden md:flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold ${
            isOptimal
              ? 'bg-[#12D99B]/10 border-[#12D99B]/28 text-[#12D99B]'
              : 'bg-[#FFB52E]/10 border-[#FFB52E]/28 text-[#FFB52E]'
          }`}
        >
          {isOptimal ? (
            <ShieldCheck className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{isOptimal ? 'Vault Fortified' : 'Rotation Advised'}</span>
        </div>

        {/* Export Backup Button */}
        <button
          type="button"
          onClick={onExportBackup}
          className="px-3.5 py-2 rounded-xl aegis-btn-secondary text-xs font-medium flex items-center gap-2"
          title="Export Encrypted .uvault Backup"
        >
          <Download className="w-3.5 h-3.5 text-[#258BFF]" />
          <span className="hidden sm:inline">Export</span>
        </button>

        {/* Restore Backup Button */}
        <button
          type="button"
          onClick={onImportBackup}
          className="px-3.5 py-2 rounded-xl aegis-btn-secondary text-xs font-medium flex items-center gap-2"
          title="Restore Vault from .uvault File"
        >
          <Upload className="w-3.5 h-3.5 text-[#18D5EE]" />
          <span className="hidden sm:inline">Restore</span>
        </button>

        {/* Notification Bell Icon */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2.5 rounded-xl aegis-btn-secondary text-[#A5B1CE] hover:text-[#F3F6FF] relative"
            title="Security Telemetry Feed"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-[#18D5EE] absolute top-2 right-2 shadow-[0_0_6px_#18D5EE]" />
            )}
          </button>

          {/* Notification Flyout Menu */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 aegis-card-elevated rounded-2xl shadow-modal p-4 space-y-3 z-50 animate-scale-in">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#1E2C4F]">
                <h4 className="text-xs font-bold text-[#F3F6FF]">Security Telemetry Feed</h4>
                <button
                  type="button"
                  onClick={() => setAcknowledgedCount(telemetryItems.length)}
                  className="text-[10px] text-[#18D5EE] hover:underline font-mono"
                >
                  {unreadCount > 0 ? `${unreadCount} New • Clear` : 'All Read'}
                </button>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
                {telemetryItems.map((n) => (
                  <div
                    key={n.id}
                    className="p-2.5 rounded-xl bg-[#0A1020] border border-[#1E2C4F] flex items-start gap-2.5 text-xs"
                  >
                    {n.type === 'success' && (
                      <CheckCircle2 className="w-4 h-4 text-[#12D99B] shrink-0 mt-0.5" />
                    )}
                    {n.type === 'warning' && (
                      <AlertTriangle className="w-4 h-4 text-[#FFB52E] shrink-0 mt-0.5" />
                    )}
                    {n.type === 'info' && (
                      <Info className="w-4 h-4 text-[#258BFF] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-[#F3F6FF] truncate">{n.title}</div>
                      <div className="text-[11px] text-[#A5B1CE] mt-0.5 leading-snug">
                        {n.desc}
                      </div>
                      <div className="text-[10px] text-[#6E7FA3] mt-1 font-mono">{n.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Settings Gear Icon */}
        <button
          type="button"
          onClick={onOpenSettings}
          className="p-2.5 rounded-xl aegis-btn-secondary text-[#A5B1CE] hover:text-[#F3F6FF]"
          title="Vault Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
