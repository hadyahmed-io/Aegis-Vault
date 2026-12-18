import React, { useState, useMemo } from 'react';
import { Account, BatchConfig, getServiceMetadata } from '../../types';
import { generateRandomPassword } from '../../utils/passwordUtils';
import { ReuseWarningModal } from './ReuseWarningModal';
import {
  BrandAvatar,
  PasswordStrengthIndicator,
  SearchInput,
  StatusBadge,
  ToggleSwitch
} from '../ui/primitives';
import {
  X,
  RefreshCw,
  KeyRound,
  ShieldAlert,
  Dices,
  Eye,
  EyeOff,
  Play,
  FlaskConical,
  Download,
  Check,
  CheckSquare,
  Square,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Plus
} from 'lucide-react';

interface BatchChangerModalProps {
  selectedAccounts: Account[];
  allAccounts?: Account[];
  onStartBatch: (config: BatchConfig) => void;
  onCheckPasswordReuse: (accountId: string, candidatePassword: string) => Promise<boolean>;
  onClose: () => void;
  onAddFirstAccount?: () => void;
}

type StepIndex = 1 | 2 | 3 | 4;

export const BatchChangerModal: React.FC<BatchChangerModalProps> = ({
  selectedAccounts,
  allAccounts,
  onStartBatch,
  onCheckPasswordReuse,
  onClose,
  onAddFirstAccount
}) => {
  const pool = allAccounts && allAccounts.length > 0 ? allAccounts : selectedAccounts;

  const [step, setStep] = useState<StepIndex>(1);
  const [chosenIds, setChosenIds] = useState<string[]>(() =>
    selectedAccounts.length > 0 ? selectedAccounts.map((a) => a.id) : pool.map((a) => a.id)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const [mode, setMode] = useState<'same' | 'unique'>('same');
  const [singlePassword, setSinglePassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dryRun, setDryRun] = useState(false);
  const [autoBackup, setAutoBackup] = useState(true);
  const [maxRetries, setMaxRetries] = useState(2);

  const [error, setError] = useState('');
  const [checkingReuse, setCheckingReuse] = useState(false);
  const [showReuseWarning, setShowReuseWarning] = useState(false);
  const [reusedCountState, setReusedCountState] = useState(0);
  const [pendingConfig, setPendingConfig] = useState<BatchConfig | null>(null);

  const chosenAccounts = useMemo(
    () => pool.filter((a) => chosenIds.includes(a.id)),
    [pool, chosenIds]
  );

  const filteredPool = useMemo(() => {
    return pool.filter((acc) => {
      const meta = getServiceMetadata(acc.service);
      if (categoryFilter !== 'all' && meta.category !== categoryFilter) return false;
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        acc.name.toLowerCase().includes(q) ||
        acc.username.toLowerCase().includes(q) ||
        meta.label.toLowerCase().includes(q)
      );
    });
  }, [pool, categoryFilter, searchQuery]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    pool.forEach((a) => set.add(getServiceMetadata(a.service).category));
    return ['all', ...Array.from(set)];
  }, [pool]);

  const toggleAccount = (id: string) => {
    setChosenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setError('');
  };

  const selectAllFiltered = () => {
    const ids = new Set(chosenIds);
    filteredPool.forEach((a) => ids.add(a.id));
    setChosenIds(Array.from(ids));
    setError('');
  };

  const clearSelection = () => {
    setChosenIds([]);
  };

  const handleGeneratePassword = () => {
    const generated = generateRandomPassword(20, true, true, true, true);
    setSinglePassword(generated);
    setShowPassword(true);
    navigator.clipboard.writeText(generated);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    setError('');
  };

  const handleNextStep = () => {
    setError('');
    if (step === 1) {
      if (chosenAccounts.length === 0) {
        setError('Select at least one account to continue.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (mode === 'same') {
        if (!singlePassword) {
          setError('Enter a target password or click "Generate Strong Key".');
          return;
        }
        if (singlePassword.length < 8) {
          setError('Target password must be at least 8 characters long.');
          return;
        }
      }
      setStep(3);
    } else if (step === 3) {
      setStep(4);
    }
  };

  const handleLaunch = async (overrideReuseCheck = false) => {
    setError('');
    if (chosenAccounts.length === 0) {
      setError('Please select at least one account.');
      setStep(1);
      return;
    }

    if (mode === 'same') {
      if (!singlePassword || singlePassword.length < 8) {
        setError('Please provide a valid password (minimum 8 characters).');
        setStep(2);
        return;
      }

      if (!overrideReuseCheck) {
        setCheckingReuse(true);
        let reusedCount = 0;
        for (const acc of chosenAccounts) {
          const isReused = await onCheckPasswordReuse(acc.id, singlePassword);
          if (isReused) reusedCount++;
        }
        setCheckingReuse(false);

        if (reusedCount > 0) {
          const config: BatchConfig = {
            accountIds: chosenAccounts.map((a) => a.id),
            mode,
            singlePassword,
            dryRun,
            autoBackup,
            maxRetries
          };
          setReusedCountState(reusedCount);
          setPendingConfig(config);
          setShowReuseWarning(true);
          return;
        }
      }
    }

    const config: BatchConfig = {
      accountIds: chosenAccounts.map((a) => a.id),
      mode,
      singlePassword: mode === 'same' ? singlePassword : undefined,
      dryRun,
      autoBackup,
      maxRetries
    };

    onStartBatch(config);
  };

  const steps: { id: StepIndex; label: string }[] = [
    { id: 1, label: 'Select Accounts' },
    { id: 2, label: 'Password Strategy' },
    { id: 3, label: 'Execution Options' },
    { id: 4, label: 'Review & Launch' }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#060A15]/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-3xl aegis-card-elevated rounded-2xl shadow-modal overflow-hidden flex flex-col max-h-[88vh] animate-scale-in">
        {/* Console Header */}
        <div className="px-6 py-4 border-b border-[#1E2C4F] bg-[#080D1C] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#6335E9]/20 border border-[#804DF8]/40 flex items-center justify-center text-[#B794FF] shadow-[0_0_12px_rgba(99,53,233,0.3)]">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#F3F6FF]">
                Batch Password Change Console
              </h2>
              <p className="text-xs text-[#A5B1CE] mt-0.5">
                Sequential Playwright browser automation with 2FA auto-detection
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6E7FA3] hover:text-[#F3F6FF] hover:bg-[#151D34] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4-Stage Stepper Bar */}
        <div className="px-6 py-3 bg-[#080D1C]/60 border-b border-[#1E2C4F] grid grid-cols-4 gap-2">
          {steps.map((s) => {
            const isActive = step === s.id;
            const isDone = step > s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (s.id < step) setStep(s.id);
                }}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-left transition-all border ${
                  isActive
                    ? 'bg-[#151D34] border-[#258BFF]/50 text-[#F3F6FF] shadow-sm'
                    : isDone
                    ? 'bg-[#0A1020] border-[#12D99B]/30 text-[#12D99B] cursor-pointer'
                    : 'bg-transparent border-transparent text-[#6E7FA3] cursor-default'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-md text-[10px] font-mono font-bold flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'bg-[#258BFF] text-white'
                      : isDone
                      ? 'bg-[#12D99B]/15 text-[#12D99B] border border-[#12D99B]/35'
                      : 'bg-[#151D34] text-[#6E7FA3]'
                  }`}
                >
                  {isDone ? <Check className="w-3 h-3" /> : s.id}
                </span>
                <span className="text-xs font-medium truncate">{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* Stage Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-[#F04472]/12 border border-[#F04472]/35 text-[#FF789C] text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* STAGE 1: SELECT ACCOUNTS */}
          {step === 1 && (
            <div className="space-y-4">
              {pool.length === 0 ? (
                <div className="p-8 rounded-2xl border border-dashed border-[#1E2C4F] bg-[#0A1020] text-center space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-[#258BFF]/15 border border-[#258BFF]/35 flex items-center justify-center text-[#258BFF] mx-auto">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#F3F6FF]">No Accounts in Local Vault</h4>
                    <p className="text-xs text-[#A5B1CE] mt-1 max-w-sm mx-auto leading-relaxed">
                      Add at least one account to your encrypted vault before launching automated batch password rotation.
                    </p>
                  </div>
                  {onAddFirstAccount && (
                    <button
                      type="button"
                      onClick={onAddFirstAccount}
                      className="px-4 py-2 rounded-xl aegis-btn-primary text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add First Account</span>
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={selectAllFiltered}
                        className="px-2.5 py-1.5 rounded-lg aegis-btn-secondary text-xs font-medium flex items-center gap-1.5"
                      >
                        <CheckSquare className="w-3.5 h-3.5 text-[#258BFF]" />
                        <span>Select All</span>
                      </button>
                      <button
                        type="button"
                        onClick={clearSelection}
                        className="px-2.5 py-1.5 rounded-lg aegis-btn-secondary text-xs font-medium text-[#A5B1CE]"
                      >
                        Clear
                      </button>
                      <span className="text-xs text-[#A5B1CE] ml-1">
                        Selected:{' '}
                        <strong className="text-[#F3F6FF] font-mono">{chosenIds.length}</strong> of{' '}
                        {pool.length}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="aegis-input rounded-lg px-2.5 py-1.5 text-xs"
                      >
                        {categories.map((cat) => (
                          <option key={cat} value={cat} className="bg-[#0E162B]">
                            {cat === 'all' ? 'All Categories' : cat}
                          </option>
                        ))}
                      </select>
                      <SearchInput
                        value={searchQuery}
                        onChange={setSearchQuery}
                        placeholder="Filter accounts..."
                        className="w-48"
                      />
                    </div>
                  </div>

                  {filteredPool.length === 0 ? (
                    <div className="p-8 rounded-xl border border-dashed border-[#1E2C4F] text-center text-xs text-[#6E7FA3]">
                      No accounts available matching your filter.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                      {filteredPool.map((acc) => {
                        const isChecked = chosenIds.includes(acc.id);
                        const meta = getServiceMetadata(acc.service);
                        return (
                          <div
                            key={acc.id}
                            onClick={() => toggleAccount(acc.id)}
                            className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                              isChecked
                                ? 'bg-[#151D34] border-[#258BFF]/55 shadow-sm'
                                : 'bg-[#0A1020] border-[#1E2C4F] hover:border-[#2C4073]'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {isChecked ? (
                                <CheckSquare className="w-4 h-4 text-[#258BFF] shrink-0" />
                              ) : (
                                <Square className="w-4 h-4 text-[#6E7FA3] shrink-0" />
                              )}
                              <BrandAvatar service={acc.service} size="sm" />
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-[#F3F6FF] truncate">
                                  {acc.name}
                                </div>
                                <div className="text-[11px] font-mono text-[#A5B1CE] truncate">
                                  {acc.username}
                                </div>
                              </div>
                            </div>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#11182C] text-[#6E7FA3] border border-[#1E2C4F] shrink-0">
                              {meta.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* STAGE 2: PASSWORD STRATEGY */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => setMode('same')}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    mode === 'same'
                      ? 'bg-[#151D34] border-[#258BFF] text-[#F3F6FF]'
                      : 'bg-[#0A1020] border-[#1E2C4F] text-[#A5B1CE] hover:border-[#2C4073]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#F3F6FF] flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-[#258BFF]" />
                      <span>Same Password for All</span>
                    </span>
                    {mode === 'same' && <StatusBadge variant="accent" label="Selected" />}
                  </div>
                  <p className="text-xs text-[#A5B1CE] leading-relaxed">
                    Define a single new password to apply sequentially across all{' '}
                    {chosenAccounts.length} selected account(s).
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('unique')}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    mode === 'unique'
                      ? 'bg-[#151D34] border-[#804DF8] text-[#F3F6FF]'
                      : 'bg-[#0A1020] border-[#1E2C4F] text-[#A5B1CE] hover:border-[#2C4073]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#F3F6FF] flex items-center gap-2">
                      <Dices className="w-4 h-4 text-[#804DF8]" />
                      <span>Unique Password Per Account</span>
                    </span>
                    {mode === 'unique' && <StatusBadge variant="violet" label="Selected" />}
                  </div>
                  <p className="text-xs text-[#A5B1CE] leading-relaxed">
                    Automatically synthesize an independent 18-character cryptographic key for each individual account.
                  </p>
                </button>
              </div>

              {mode === 'same' ? (
                <div className="p-4 rounded-xl bg-[#0A1020] border border-[#1E2C4F] space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-[#F3F6FF]">
                      Target New Password
                    </label>
                    <button
                      type="button"
                      onClick={handleGeneratePassword}
                      className="px-2.5 py-1 rounded-lg bg-[#258BFF]/15 hover:bg-[#258BFF]/25 border border-[#258BFF]/35 text-[#60A5FA] text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <Dices className="w-3.5 h-3.5" />
                      <span>{copied ? 'Generated & Copied!' : 'Generate Strong Key'}</span>
                    </button>
                  </div>

                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={singlePassword}
                      onChange={(e) => setSinglePassword(e.target.value)}
                      placeholder="Enter target password..."
                      autoFocus
                      className="w-full aegis-input rounded-xl pl-3.5 pr-10 py-2.5 text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E7FA3] hover:text-[#F3F6FF]"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {singlePassword && <PasswordStrengthIndicator password={singlePassword} />}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#0A1020] border border-[#12D99B]/30 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#12D99B] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#A5B1CE] leading-relaxed">
                    <strong className="text-[#F3F6FF]">Zero Cross-Service Correlation:</strong> Each selected account will receive its own freshly generated 18-character high-entropy password, which is immediately encrypted and saved into your local vault upon completion.
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STAGE 3: EXECUTION OPTIONS */}
          {step === 3 && (
            <div className="space-y-3.5">
              <ToggleSwitch
                checked={dryRun}
                onChange={setDryRun}
                icon={<FlaskConical className="w-4 h-4 text-[#258BFF]" />}
                label="Dry Run Mode (Simulation Only)"
                description="Authenticates and navigates to each service's password change form to verify session readiness without submitting the new password."
              />

              <ToggleSwitch
                checked={autoBackup}
                onChange={setAutoBackup}
                icon={<Download className="w-4 h-4 text-[#12D99B]" />}
                label="Automatic Encrypted Pre-Batch Backup"
                description="Creates a timestamped AES-256-GCM .uvault snapshot on disk before modifying any account."
              />

              <div className="p-4 rounded-xl bg-[#0A1020] border border-[#1E2C4F] flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-[#F3F6FF]">
                    Retry Attempts on Network Timeout
                  </div>
                  <div className="text-[11px] text-[#A5B1CE] mt-0.5">
                    Automatic retries before requesting human intervention
                  </div>
                </div>
                <select
                  value={maxRetries}
                  onChange={(e) => setMaxRetries(parseInt(e.target.value, 10))}
                  className="aegis-input rounded-lg px-3 py-1.5 text-xs font-mono"
                >
                  {[0, 1, 2, 3].map((r) => (
                    <option key={r} value={r} className="bg-[#0E162B]">
                      {r} {r === 1 ? 'retry' : 'retries'}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* STAGE 4: REVIEW & CONFIRM */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
                  <div className="text-[11px] text-[#6E7FA3]">Target Accounts</div>
                  <div className="text-base font-bold font-mono text-[#F3F6FF] mt-1">
                    {chosenAccounts.length} Account(s)
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
                  <div className="text-[11px] text-[#6E7FA3]">Password Strategy</div>
                  <div className="text-xs font-semibold text-[#60A5FA] mt-1.5">
                    {mode === 'same' ? 'Unified Target Key' : 'Unique 18-Char Keys'}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
                  <div className="text-[11px] text-[#6E7FA3]">Execution Mode</div>
                  <div className="text-xs font-semibold text-[#12D99B] mt-1.5">
                    {dryRun ? 'Dry Run Simulation' : 'Live Vault Rotation'}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0A1020] border border-[#1E2C4F] space-y-2.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#6E7FA3]">
                  Execution Queue ({chosenAccounts.length})
                </div>
                <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto">
                  {chosenAccounts.map((acc) => (
                    <div
                      key={acc.id}
                      className="px-2.5 py-1.5 rounded-lg bg-[#151D34] border border-[#1E2C4F] flex items-center gap-2 text-xs"
                    >
                      <BrandAvatar service={acc.service} size="xs" />
                      <span className="font-medium text-[#F3F6FF]">{acc.name}</span>
                      <span className="text-[10px] font-mono text-[#6E7FA3]">({acc.username})</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#151D34]/60 border border-[#1E2C4F] text-xs text-[#A5B1CE] leading-relaxed">
                Accounts will be processed sequentially one-by-one. If any service prompts for 2FA, CAPTCHA, or mobile confirmation, automation will pause safely and wait for your approval.
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-[#1E2C4F] bg-[#080D1C] flex items-center justify-between">
          <div>
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((step - 1) as StepIndex)}
                className="px-3.5 py-2 rounded-xl aegis-btn-secondary text-xs font-medium flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous Step</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl aegis-btn-secondary text-xs font-medium"
              >
                Cancel
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {step < 4 ? (
              <button
                type="button"
                disabled={pool.length === 0}
                onClick={handleNextStep}
                className="px-5 py-2 rounded-xl aegis-btn-primary text-xs font-semibold flex items-center gap-1.5"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={checkingReuse}
                onClick={() => handleLaunch(false)}
                className="px-6 py-2 rounded-xl btn-purple-glow text-xs font-semibold flex items-center gap-2"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>
                  {checkingReuse
                    ? 'Auditing Password History...'
                    : dryRun
                    ? 'Start Dry Run Simulation'
                    : 'Start Batch Password Change'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Password Reuse Warning Overlay */}
      {showReuseWarning && pendingConfig && (
        <ReuseWarningModal
          reusedAccountsCount={reusedCountState}
          onProceed={() => {
            setShowReuseWarning(false);
            onStartBatch(pendingConfig);
          }}
          onCancel={() => setShowReuseWarning(false)}
        />
      )}
    </div>
  );
};
