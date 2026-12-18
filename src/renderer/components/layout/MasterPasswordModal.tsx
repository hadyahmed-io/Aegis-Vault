import React, { useState, useRef, useEffect } from 'react';
import {
  Lock,
  KeyRound,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Dices,
  Check,
  RotateCcw,
  ShieldCheck,
  Cpu,
  HardDrive
} from 'lucide-react';
import {
  generateRandomPassword,
  calculatePasswordStrength,
  estimateCrackTime
} from '../../utils/passwordUtils';
import { PasswordStrengthIndicator, ConfirmationModal } from '../ui/primitives';

interface MasterPasswordModalProps {
  isInitialized: boolean;
  onUnlock: (password: string) => Promise<boolean>;
  onSetup: (password: string) => Promise<boolean>;
  onResetVault?: () => Promise<void>;
}

export const MasterPasswordModal: React.FC<MasterPasswordModalProps> = ({
  isInitialized,
  onUnlock,
  onSetup,
  onResetVault
}) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const passwordInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    passwordInputRef.current?.focus();
  }, [isInitialized]);

  const strength = calculatePasswordStrength(password);
  const crackTime = estimateCrackTime(strength.entropy);

  const handleGenerate = () => {
    const generated = generateRandomPassword(20, true, true, true, true);
    setPassword(generated);
    setConfirmPassword(generated);
    setShowPassword(true);
    setShowConfirmPassword(true);

    navigator.clipboard.writeText(generated);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!password) {
      setError('Master Password is required.');
      return;
    }

    if (!isInitialized) {
      if (password.length < 8) {
        setError('Master Password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Master Password confirmation does not match.');
        return;
      }
      setLoading(true);
      try {
        const success = await onSetup(password);
        if (!success) setError('Failed to initialize Master Password.');
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(true);
      try {
        const success = await onUnlock(password);
        if (!success) {
          setError('Invalid Master Password. Verify your key or factory-reset below.');
        }
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="fixed inset-x-0 top-8 bottom-0 z-40 aegis-shell-bg flex flex-col justify-between p-6 select-none overflow-y-auto">
      {/* Subtle Architectural Cyber Grid Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <svg className="w-full h-full opacity-[0.14]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="authGridGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#258BFF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#18D5EE" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <pattern id="authGrid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="url(#authGridGrad)" strokeWidth="0.7" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#authGrid)" />
        </svg>
      </div>

      {/* Top Spacer */}
      <div className="relative z-10 flex items-center justify-center pt-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#11182C]/90 border border-[#1E2C4F] text-[11px] font-medium text-[#A5B1CE] shadow-card">
          <span className="w-2 h-2 rounded-full bg-[#12D99B] shadow-[0_0_8px_#12D99B]" />
          <span>Zero-Knowledge Local Enclave • Zero Network Telemetry</span>
        </div>
      </div>

      {/* Center Auth Card */}
      <div className="relative z-10 w-full max-w-[440px] mx-auto my-6 aegis-card-elevated rounded-2xl p-8 shadow-modal animate-scale-in">
        {/* Brand Identity Header */}
        <div className="text-center mb-6">
          <div className="relative w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <div className="absolute inset-0 rounded-2xl bg-[#258BFF]/20 blur-xl" />
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-b from-[#17284E] to-[#0D162D] border border-[#258BFF]/45 shadow-[0_0_24px_rgba(37,139,255,0.35)] flex items-center justify-center">
              {isInitialized ? (
                <Lock className="w-7 h-7 text-[#18D5EE] filter drop-shadow-[0_0_8px_rgba(24,213,238,0.6)]" />
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="w-8 h-8 text-[#258BFF] filter drop-shadow-[0_0_8px_#258BFF]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <circle cx="12" cy="10" r="2.1" fill="#18D5EE" stroke="#18D5EE" />
                  <path d="M12 12.1V16" stroke="#18D5EE" strokeWidth="2.1" />
                </svg>
              )}
            </div>
          </div>

          <div className="inline-flex items-center gap-2 mb-2">
            <span className="font-extrabold text-sm tracking-wider text-[#F3F6FF]">AEGIS VAULT</span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#6335E9] text-white tracking-widest shadow-[0_0_10px_rgba(99,53,233,0.5)]">
              PRO
            </span>
          </div>

          <h1 className="text-xl font-extrabold text-[#F3F6FF] tracking-tight">
            {isInitialized ? 'Unlock Security Workstation' : 'Initialize Master Vault Key'}
          </h1>
          <p className="text-xs text-[#A5B1CE] mt-1.5 leading-relaxed">
            {isInitialized
              ? 'Enter your Master Password to derive your 256-bit PBKDF2 key in volatile memory.'
              : 'Establish a strong Master Password to protect your local AES-256-GCM vault.'}
          </p>
        </div>

        {/* Quick Synthesizer Action during Initial Setup */}
        {!isInitialized && (
          <div className="mb-5">
            <button
              type="button"
              onClick={handleGenerate}
              className="w-full py-2.5 px-3.5 rounded-xl bg-[#131C33] hover:bg-[#192544] border border-[#258BFF]/40 text-[#60A5FA] hover:text-[#93C5FD] text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <Dices className="w-4 h-4" />
              <span>
                {copied
                  ? 'Synthesized & Copied 20-Char Key!'
                  : 'Synthesize 20-Char Master Key'}
              </span>
              {copied && <Check className="w-3.5 h-3.5 text-[#12D99B]" />}
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#F04472]/12 border border-[#F04472]/35 text-[#FF789C] text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#A5B1CE] mb-1.5">
              Master Password
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#6E7FA3] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                ref={passwordInputRef}
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Master Password..."
                autoFocus
                className="w-full aegis-input rounded-xl pl-10 pr-10 py-2.5 text-xs font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E7FA3] hover:text-[#F3F6FF] p-1 transition-colors"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {password && !isInitialized && (
              <div className="mt-2.5 p-3 rounded-xl bg-[#0A1020] border border-[#1E2C4F] space-y-2">
                <PasswordStrengthIndicator password={password} />
                <div className="flex items-center justify-between text-[11px] text-[#6E7FA3]">
                  <span>Estimated brute-force resistance:</span>
                  <span className="font-mono font-semibold text-[#18D5EE]">{crackTime}</span>
                </div>
              </div>
            )}
          </div>

          {!isInitialized && (
            <div>
              <label className="block text-xs font-medium text-[#A5B1CE] mb-1.5">
                Confirm Master Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#6E7FA3] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm Master Password..."
                  className="w-full aegis-input rounded-xl pl-10 pr-10 py-2.5 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E7FA3] hover:text-[#F3F6FF] p-1 transition-colors"
                  title={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl aegis-btn-primary text-xs font-semibold flex items-center justify-center gap-2 mt-2"
          >
            <span>
              {loading
                ? 'Deriving PBKDF2-SHA256 Key...'
                : isInitialized
                ? 'Unlock Workstation'
                : 'Initialize Encrypted Vault'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {isInitialized && onResetVault && (
            <div className="pt-3 border-t border-[#1E2C4F] text-center">
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="text-xs text-[#6E7FA3] hover:text-[#F04472] inline-flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Forgot Master Key? Factory Reset Local Vault</span>
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Bottom Cryptographic Assurance Strip */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#6E7FA3] pb-1">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#12D99B]" />
          <span>AES-256-GCM Authenticated Cipher</span>
        </span>
        <span className="text-[#1E2C4F]">•</span>
        <span className="inline-flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5 text-[#258BFF]" />
          <span>PBKDF2-HMAC-SHA256 (100,000 Rounds)</span>
        </span>
        <span className="text-[#1E2C4F]">•</span>
        <span className="inline-flex items-center gap-1.5">
          <HardDrive className="w-3.5 h-3.5 text-[#18D5EE]" />
          <span>100% Local Encrypted Storage</span>
        </span>
      </div>

      {showResetConfirm && onResetVault && (
        <ConfirmationModal
          title="Factory Reset Local Vault?"
          subtitle="Permanent wipe of encrypted database & sessions"
          description="Because Aegis Vault is zero-knowledge with no master recovery backdoor, resetting permanently erases all stored accounts, encrypted backups, and isolated browser sessions so you can initialize a fresh vault."
          confirmLabel="Erase & Reinitialize Vault"
          variant="danger"
          onConfirm={async () => {
            setShowResetConfirm(false);
            setPassword('');
            setConfirmPassword('');
            setError('');
            await onResetVault();
          }}
          onCancel={() => setShowResetConfirm(false)}
        />
      )}
    </div>
  );
};
