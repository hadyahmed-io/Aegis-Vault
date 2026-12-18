import React from 'react';
import {
  ShieldCheck,
  KeyRound,
  Wand2,
  Activity,
  Settings,
  Zap,
  Lock,
  Unlock,
  Shield
} from 'lucide-react';

export type NavTab = 'dashboard' | 'accounts' | 'generator' | 'logs' | 'settings';

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenBatchChanger: () => void;
  onLockVault: () => void;
  lastActivityTime?: string;
  accountsCount?: number;
  logsCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  onOpenBatchChanger,
  onLockVault,
  lastActivityTime = 'Ready',
  accountsCount = 0,
  logsCount = 0
}) => {
  const navItems: {
    id: NavTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'dashboard', label: 'Security Overview', icon: ShieldCheck },
    { id: 'accounts', label: 'Accounts Vault', icon: KeyRound, badge: accountsCount },
    { id: 'generator', label: 'Password Generator', icon: Wand2 },
    { id: 'logs', label: 'Audit & Activity', icon: Activity, badge: logsCount },
    { id: 'settings', label: 'Vault Settings', icon: Settings }
  ];

  return (
    <aside className="w-[248px] bg-[#080D1C] border-r border-[#1E2C4F] flex flex-col justify-between h-full select-none shrink-0 overflow-y-auto">
      <div className="p-4 space-y-5">
        {/* Top Branding Area */}
        <div className="flex flex-col items-center text-center pt-2 pb-1">
          <div className="relative mb-3 flex items-center justify-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-[#16274F] to-[#0C152B] border border-[#258BFF]/45 shadow-[0_0_26px_rgba(37,139,255,0.35),inset_0_1px_0_rgba(255,255,255,0.12)] flex items-center justify-center relative">
              <svg
                viewBox="0 0 24 24"
                className="w-9 h-9 text-[#258BFF] filter drop-shadow-[0_0_8px_#258BFF]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <circle cx="12" cy="10" r="2.2" fill="#18D5EE" stroke="#18D5EE" />
                <path d="M12 12.2V16" stroke="#18D5EE" strokeWidth="2.2" />
              </svg>
            </div>
          </div>

          <div className="flex items-center gap-2 justify-center">
            <h1 className="font-extrabold text-base tracking-wider text-[#F3F6FF]">
              AEGIS VAULT
            </h1>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#6335E9] text-white tracking-widest shadow-[0_0_8px_rgba(99,53,233,0.5)]">
              PRO
            </span>
          </div>

          <p className="text-[11px] text-[#6E7FA3] mt-0.5 tracking-wide">
            Your Digital Life. Fortified.
          </p>
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all relative ${
                  isActive
                    ? 'bg-gradient-to-r from-[#1764F5] to-[#258BFF] text-white shadow-[0_4px_16px_rgba(37,139,255,0.35),inset_0_1px_0_rgba(255,255,255,0.2)]'
                    : 'text-[#A5B1CE] hover:text-[#F3F6FF] hover:bg-[#11182C]'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-[#18D5EE] shadow-[0_0_8px_#18D5EE]" />
                )}
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-[#6E7FA3]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-semibold shrink-0 ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-[#11182C] border border-[#1E2C4F] text-[#A5B1CE]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Batch Password Change Button */}
        <div>
          <button
            type="button"
            onClick={onOpenBatchChanger}
            className="w-full py-2.5 px-3 rounded-xl btn-purple-glow text-xs font-semibold flex items-center justify-center gap-2 text-white"
          >
            <Zap className="w-4 h-4 fill-current" />
            <span>Batch Password Change</span>
          </button>
        </div>

        {/* Vault Status Panel */}
        <div className="aegis-card rounded-xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#6E7FA3] font-medium text-[11px]">Vault Status</span>
            <div className="flex items-center gap-1.5 text-[#12D99B] font-semibold text-[11px]">
              <Unlock className="w-3.5 h-3.5" />
              <span>Unlocked</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-2 border-t border-[#1E2C4F]/80">
            <span className="text-[#6E7FA3] font-medium text-[11px]">Encryption</span>
            <div className="flex items-center gap-1.5 text-[#A5B1CE] font-mono text-[11px]">
              <Shield className="w-3.5 h-3.5 text-[#258BFF]" />
              <span>AES-256-GCM</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-2 border-t border-[#1E2C4F]/80">
            <span className="text-[#6E7FA3] font-medium text-[11px]">Last Activity</span>
            <div className="flex items-center gap-1.5 text-[#A5B1CE] font-mono text-[11px]">
              <Activity className="w-3.5 h-3.5 text-[#804DF8]" />
              <span>{lastActivityTime}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Lock Vault Button */}
      <div className="p-4 border-t border-[#1A2644] bg-[#060A15]">
        <button
          type="button"
          onClick={onLockVault}
          className="w-full py-2.5 px-3 rounded-xl aegis-btn-secondary hover:border-[#F04472]/45 hover:text-[#FF789C] text-xs font-medium flex items-center justify-between transition-all"
        >
          <span className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5" />
            <span>Lock Vault</span>
          </span>
          <kbd className="px-1.5 py-0.5 text-[9px] font-mono bg-[#0A1020] border border-[#1E2C4F] rounded text-[#6E7FA3]">
            Ctrl+L
          </kbd>
        </button>
      </div>
    </aside>
  );
};
