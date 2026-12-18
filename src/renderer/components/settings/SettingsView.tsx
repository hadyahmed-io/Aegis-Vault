import React, { useState } from 'react';
import { AppSettings } from '../../types';
import { ConfirmationModal, StatusBadge, ToggleSwitch } from '../ui/primitives';
import {
  Shield,
  History,
  Database,
  Cpu,
  Monitor,
  Info,
  Save,
  Check,
  Download,
  Upload,
  Lock,
  RotateCcw,
  Camera
} from 'lucide-react';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => Promise<void>;
  onExportBackup: () => void;
  onImportBackup: () => void;
  onLockVault?: () => void;
  onResetVault?: () => Promise<void>;
}

type SettingsCategory =
  | 'security'
  | 'history'
  | 'backup'
  | 'automation'
  | 'appearance'
  | 'about';

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onLockVault,
  onResetVault
}) => {
  const [activeCategory, setActiveCategory] = useState<SettingsCategory>('security');
  const [autoLockMinutes, setAutoLockMinutes] = useState(settings.autoLockMinutes);
  const [historyLimit, setHistoryLimit] = useState(settings.historyLimit);
  const [screenshotsEnabled, setScreenshotsEnabled] = useState(settings.screenshotsEnabled);
  const [maxRetries, setMaxRetries] = useState(settings.maxRetries);
  const [autoBackupBeforeBatch, setAutoBackupBeforeBatch] = useState(
    settings.autoBackupBeforeBatch
  );
  const [saved, setSaved] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleSave = async () => {
    await onUpdateSettings({
      autoLockMinutes,
      historyLimit,
      screenshotsEnabled,
      maxRetries,
      autoBackupBeforeBatch
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const categories: {
    id: SettingsCategory;
    label: string;
    description: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    {
      id: 'security',
      label: 'Security',
      description: 'Master key & lock policy',
      icon: Shield
    },
    {
      id: 'history',
      label: 'Password History',
      description: 'Retention & reuse checks',
      icon: History
    },
    {
      id: 'backup',
      label: 'Backup & Restore',
      description: 'Encrypted .uvault snapshots',
      icon: Database
    },
    {
      id: 'automation',
      label: 'Automation',
      description: 'Playwright browser engine',
      icon: Cpu
    },
    {
      id: 'appearance',
      label: 'Appearance',
      description: 'Workstation interface',
      icon: Monitor
    },
    {
      id: 'about',
      label: 'About Aegis Vault',
      description: 'Architecture & specifications',
      icon: Info
    }
  ];

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto h-full overflow-y-auto">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Category Navigation */}
        <div className="md:col-span-4 lg:col-span-3 space-y-1.5">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl flex items-center gap-3 transition-all ${
                  active
                    ? 'bg-[#151D34] text-[#F3F6FF] border border-[#283A66] shadow-sm'
                    : 'text-[#A5B1CE] hover:text-[#F3F6FF] hover:bg-[#11182C] border border-transparent'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    active
                      ? 'bg-[#258BFF]/15 text-[#258BFF] border border-[#258BFF]/35'
                      : 'bg-[#0A1020] text-[#6E7FA3] border border-[#1E2C4F]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{cat.label}</div>
                  <div className="text-[10px] text-[#6E7FA3] truncate">{cat.description}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Category Content */}
        <div className="md:col-span-8 lg:col-span-9 space-y-5">
          {activeCategory === 'security' && (
            <div className="aegis-card rounded-2xl p-6 space-y-6">
              <div className="border-b border-[#1E2C4F] pb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#F3F6FF]">
                    Vault Security &amp; Session Lock
                  </h3>
                  <p className="text-xs text-[#A5B1CE] mt-0.5">
                    Configure inactivity lock timeouts and hardware key zeroization behavior.
                  </p>
                </div>
                <StatusBadge variant="success" label="AES-256-GCM Active" dot />
              </div>

              <div className="max-w-md space-y-2">
                <label className="block text-xs font-medium text-[#F3F6FF]">
                  Inactivity Auto-Lock Timeout (Minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={autoLockMinutes}
                  onChange={(e) => setAutoLockMinutes(parseInt(e.target.value, 10) || 15)}
                  className="w-full aegis-input rounded-xl px-3.5 py-2 text-xs font-mono"
                />
                <p className="text-[11px] text-[#6E7FA3]">
                  Automatically locks the vault and overwrites the in-memory encryption key Buffer with zeros after inactivity.
                </p>
              </div>

              <div className="pt-4 border-t border-[#1E2C4F] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {onLockVault && (
                    <button
                      type="button"
                      onClick={onLockVault}
                      className="px-3.5 py-2 rounded-xl aegis-btn-secondary text-xs font-medium flex items-center gap-2"
                    >
                      <Lock className="w-3.5 h-3.5 text-[#FFB52E]" />
                      <span>Lock Vault Now</span>
                    </button>
                  )}

                  {onResetVault && (
                    <button
                      type="button"
                      onClick={() => setShowResetConfirm(true)}
                      className="px-3.5 py-2 rounded-xl aegis-btn-danger text-xs font-medium flex items-center gap-2"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Factory Reset Local Vault</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  className="px-4 py-2 rounded-xl aegis-btn-primary text-xs font-semibold flex items-center gap-2"
                >
                  {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{saved ? 'Saved Changes' : 'Save Security Settings'}</span>
                </button>
              </div>
            </div>
          )}

          {activeCategory === 'history' && (
            <div className="aegis-card rounded-2xl p-6 space-y-6">
              <div className="border-b border-[#1E2C4F] pb-4">
                <h3 className="text-sm font-bold text-[#F3F6FF]">
                  Password History &amp; Reuse Prevention
                </h3>
                <p className="text-xs text-[#A5B1CE] mt-0.5">
                  Control how many historical encrypted passwords are retained per account to prevent accidental key reuse.
                </p>
              </div>

              <div className="max-w-md space-y-2">
                <label className="block text-xs font-medium text-[#F3F6FF]">
                  Password History Retention Depth
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={historyLimit}
                  onChange={(e) => setHistoryLimit(parseInt(e.target.value, 10) || 5)}
                  className="w-full aegis-input rounded-xl px-3.5 py-2 text-xs font-mono"
                />
                <p className="text-[11px] text-[#6E7FA3]">
                  Before any batch password change, Aegis Vault checks candidate passwords against the current password and the last {historyLimit} encrypted historical entries.
                </p>
              </div>

              <div className="pt-4 border-t border-[#1E2C4F] flex justify-end">
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-4 py-2 rounded-xl aegis-btn-primary text-xs font-semibold flex items-center gap-2"
                >
                  {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{saved ? 'Saved Changes' : 'Save History Policy'}</span>
                </button>
              </div>
            </div>
          )}

          {activeCategory === 'backup' && (
            <div className="aegis-card rounded-2xl p-6 space-y-6">
              <div className="border-b border-[#1E2C4F] pb-4">
                <h3 className="text-sm font-bold text-[#F3F6FF]">
                  Encrypted Backup &amp; Restoration (.uvault)
                </h3>
                <p className="text-xs text-[#A5B1CE] mt-0.5">
                  Export or restore full AES-256-GCM encrypted vault snapshots including accounts, folders, tags, and password history.
                </p>
              </div>

              <ToggleSwitch
                checked={autoBackupBeforeBatch}
                onChange={setAutoBackupBeforeBatch}
                icon={<Download className="w-4 h-4 text-[#12D99B]" />}
                label="Automatic Pre-Batch Encrypted Backup"
                description="Automatically writes a timestamped .uvault snapshot to local disk before executing any batch password rotation."
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={onExportBackup}
                  className="p-4 rounded-xl bg-[#0A1020] hover:bg-[#151D34] border border-[#1E2C4F] hover:border-[#258BFF]/45 text-left transition-all flex items-center gap-3"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#258BFF]/15 border border-[#258BFF]/30 flex items-center justify-center text-[#258BFF]">
                    <Download className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#F3F6FF]">
                      Export Encrypted Backup
                    </div>
                    <div className="text-[11px] text-[#6E7FA3]">Save .uvault file to disk</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onImportBackup}
                  className="p-4 rounded-xl bg-[#0A1020] hover:bg-[#151D34] border border-[#1E2C4F] hover:border-[#18D5EE]/45 text-left transition-all flex items-center gap-3"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#18D5EE]/15 border border-[#18D5EE]/30 flex items-center justify-center text-[#18D5EE]">
                    <Upload className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#F3F6FF]">
                      Restore from Backup
                    </div>
                    <div className="text-[11px] text-[#6E7FA3]">Import existing .uvault file</div>
                  </div>
                </button>
              </div>

              <div className="pt-4 border-t border-[#1E2C4F] flex justify-end">
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-4 py-2 rounded-xl aegis-btn-primary text-xs font-semibold flex items-center gap-2"
                >
                  {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{saved ? 'Saved Changes' : 'Save Backup Preferences'}</span>
                </button>
              </div>
            </div>
          )}

          {activeCategory === 'automation' && (
            <div className="aegis-card rounded-2xl p-6 space-y-6">
              <div className="border-b border-[#1E2C4F] pb-4">
                <h3 className="text-sm font-bold text-[#F3F6FF]">
                  Browser Automation Engine
                </h3>
                <p className="text-xs text-[#A5B1CE] mt-0.5">
                  Configure sequential Playwright execution retries and diagnostic failure capture.
                </p>
              </div>

              <div className="max-w-md space-y-2">
                <label className="block text-xs font-medium text-[#F3F6FF]">
                  Maximum Retry Attempts per Account
                </label>
                <input
                  type="number"
                  min="0"
                  max="5"
                  value={maxRetries}
                  onChange={(e) => setMaxRetries(parseInt(e.target.value, 10) || 2)}
                  className="w-full aegis-input rounded-xl px-3.5 py-2 text-xs font-mono"
                />
                <p className="text-[11px] text-[#6E7FA3]">
                  Number of automatic retry attempts before marking an account as requiring manual review.
                </p>
              </div>

              <ToggleSwitch
                checked={screenshotsEnabled}
                onChange={setScreenshotsEnabled}
                icon={<Camera className="w-4 h-4 text-[#258BFF]" />}
                label="Capture Diagnostic Screenshots on Failure"
                description="Saves a local diagnostic screenshot inside your encrypted enclave folder if a service page layout changes or fails unexpectedly."
              />

              <div className="pt-4 border-t border-[#1E2C4F] flex justify-end">
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-4 py-2 rounded-xl aegis-btn-primary text-xs font-semibold flex items-center gap-2"
                >
                  {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{saved ? 'Saved Changes' : 'Save Automation Settings'}</span>
                </button>
              </div>
            </div>
          )}

          {activeCategory === 'appearance' && (
            <div className="aegis-card rounded-2xl p-6 space-y-5">
              <div className="border-b border-[#1E2C4F] pb-4">
                <h3 className="text-sm font-bold text-[#F3F6FF]">
                  Workstation Appearance
                </h3>
                <p className="text-xs text-[#A5B1CE] mt-0.5">
                  Visual theme and desktop display characteristics.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#0A1020] border border-[#258BFF]/45 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-[#F3F6FF]">
                    Aegis Midnight Precision (Workstation Dark)
                  </div>
                  <p className="text-xs text-[#A5B1CE] mt-0.5">
                    Calibrated low-glare security surfaces (<code className="font-mono text-[#18D5EE]">#060A15</code> /{' '}
                    <code className="font-mono text-[#18D5EE]">#11182C</code>) with electric azure &amp; emerald semantic indicators.
                  </p>
                </div>
                <StatusBadge variant="accent" label="Active" dot />
              </div>
            </div>
          )}

          {activeCategory === 'about' && (
            <div className="aegis-card rounded-2xl p-6 space-y-5">
              <div className="border-b border-[#1E2C4F] pb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#F3F6FF]">
                    Aegis Vault PRO — Security Workstation
                  </h3>
                  <p className="text-xs text-[#A5B1CE] mt-0.5">
                    Zero-Knowledge Password Manager &amp; Automated Credential Rotation Engine
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#151D34] border border-[#283A66] font-mono text-xs text-[#18D5EE]">
                  v1.0.0
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
                  <div className="text-[#6E7FA3] text-[11px]">Symmetric Cipher</div>
                  <div className="font-mono font-semibold text-[#F3F6FF] mt-0.5">
                    AES-256-GCM (96-bit IV + 128-bit Auth Tag)
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
                  <div className="text-[#6E7FA3] text-[11px]">Key Derivation</div>
                  <div className="font-mono font-semibold text-[#F3F6FF] mt-0.5">
                    PBKDF2-HMAC-SHA256 (100,000 Rounds)
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
                  <div className="text-[#6E7FA3] text-[11px]">Automation Runtime</div>
                  <div className="font-mono font-semibold text-[#F3F6FF] mt-0.5">
                    Playwright Chromium (Persistent Contexts)
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
                  <div className="text-[#6E7FA3] text-[11px]">Data Residency</div>
                  <div className="font-mono font-semibold text-[#12D99B] mt-0.5">
                    100% Local Disk • Zero Cloud Sync
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showResetConfirm && onResetVault && (
        <ConfirmationModal
          title="Factory Reset Local Vault?"
          subtitle="Permanent wipe of encrypted database & browser sessions"
          description="Factory-resetting clears your Master Password key hash and permanently deletes all locally stored encrypted accounts, password histories, automatic backups, and isolated Chromium session profiles."
          confirmLabel="Erase & Reinitialize Vault"
          variant="danger"
          onConfirm={async () => {
            setShowResetConfirm(false);
            await onResetVault();
          }}
          onCancel={() => setShowResetConfirm(false)}
        />
      )}
    </div>
  );
};
