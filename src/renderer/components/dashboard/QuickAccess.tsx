import React from 'react';
import {
  Wand2,
  History,
  Settings,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  Download
} from 'lucide-react';

interface QuickAccessProps {
  onOpenGenerator: () => void;
  onOpenActivity: () => void;
  onOpenSettings: () => void;
  onExportBackup?: () => void;
  lastBackupTime?: string;
}

export const QuickAccess: React.FC<QuickAccessProps> = ({
  onOpenGenerator,
  onOpenActivity,
  onOpenSettings,
  onExportBackup,
  lastBackupTime
}) => {
  return (
    <div className="w-full lg:w-[281px] space-y-4 shrink-0">
      {/* Quick Access Container Card */}
      <div className="aegis-card rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#F3F6FF] tracking-tight">Quick Access</h3>
          <span className="text-[10px] font-mono text-[#6E7FA3]">TOOLS</span>
        </div>

        <div className="space-y-2.5">
          {/* Action 1: Password Generator */}
          <button
            type="button"
            onClick={onOpenGenerator}
            className="w-full p-3 rounded-xl bg-[#0A1020] hover:bg-[#151D34] border border-[#1E2C4F] hover:border-[#258BFF]/40 flex items-center justify-between gap-2.5 transition-all text-left group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#258BFF]/15 border border-[#258BFF]/30 flex items-center justify-center text-[#258BFF] shrink-0 group-hover:scale-105 transition-transform">
                <Wand2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#F3F6FF]">Password Generator</div>
                <div className="text-[11px] text-[#6E7FA3] truncate mt-0.5">
                  Synthesize CSPRNG keys
                </div>
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-[#6E7FA3] group-hover:text-[#F3F6FF] group-hover:translate-x-0.5 transition-all shrink-0" />
          </button>

          {/* Action 2: View Activity */}
          <button
            type="button"
            onClick={onOpenActivity}
            className="w-full p-3 rounded-xl bg-[#0A1020] hover:bg-[#151D34] border border-[#1E2C4F] hover:border-[#804DF8]/40 flex items-center justify-between gap-2.5 transition-all text-left group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#6335E9]/15 border border-[#6335E9]/30 flex items-center justify-center text-[#804DF8] shrink-0 group-hover:scale-105 transition-transform">
                <History className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#F3F6FF]">Audit &amp; Activity</div>
                <div className="text-[11px] text-[#6E7FA3] truncate mt-0.5">
                  Inspect rotation timeline
                </div>
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-[#6E7FA3] group-hover:text-[#F3F6FF] group-hover:translate-x-0.5 transition-all shrink-0" />
          </button>

          {/* Action 3: Manage Settings */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full p-3 rounded-xl bg-[#0A1020] hover:bg-[#151D34] border border-[#1E2C4F] hover:border-[#18D5EE]/40 flex items-center justify-between gap-2.5 transition-all text-left group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#18D5EE]/15 border border-[#18D5EE]/30 flex items-center justify-center text-[#18D5EE] shrink-0 group-hover:scale-105 transition-transform">
                <Settings className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#F3F6FF]">Vault Settings</div>
                <div className="text-[11px] text-[#6E7FA3] truncate mt-0.5">
                  Configure enclave policies
                </div>
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-[#6E7FA3] group-hover:text-[#F3F6FF] group-hover:translate-x-0.5 transition-all shrink-0" />
          </button>
        </div>
      </div>

      {/* Vault Health & Backup Card */}
      <div className="rounded-2xl border border-[#1E2C4F] bg-gradient-to-br from-[#11182C] via-[#0D2136] to-[#0C2E33] p-4 flex items-center justify-between gap-3 shadow-card">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#12D99B]/15 border border-[#12D99B]/35 flex items-center justify-center text-[#12D99B] shrink-0 shadow-[0_0_12px_rgba(18,217,155,0.25)]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#F3F6FF] truncate">
              {lastBackupTime ? 'Backup Snapshot Saved' : 'Local Enclave Protected'}
            </div>
            <div className="text-[11px] text-[#A5B1CE] truncate mt-0.5">
              {lastBackupTime ? `Last export: ${lastBackupTime}` : 'Export an encrypted .uvault copy'}
            </div>
          </div>
        </div>

        {onExportBackup ? (
          <button
            type="button"
            onClick={onExportBackup}
            className="w-7 h-7 rounded-lg bg-[#12D99B]/15 hover:bg-[#12D99B]/25 border border-[#12D99B]/35 flex items-center justify-center text-[#12D99B] shrink-0 transition-colors"
            title="Export Encrypted Snapshot Now"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        ) : (
          <div className="w-6 h-6 rounded-full bg-[#18D5EE]/15 border border-[#18D5EE]/30 flex items-center justify-center text-[#18D5EE] shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
        )}
      </div>
    </div>
  );
};
