import React, { useState } from 'react';
import { Account, getServiceMetadata } from '../../types';
import { BrandAvatar, PasswordStrengthIndicator } from '../ui/primitives';
import {
  X,
  Eye,
  EyeOff,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  Compass,
  Edit3
} from 'lucide-react';

interface AccountDetailModalProps {
  account: Account | null;
  onClose: () => void;
  onEdit?: (account: Account) => void;
  onOpenSession?: (id: string) => void;
  onCopyFeedback: (msg: string) => void;
}

export const AccountDetailModal: React.FC<AccountDetailModalProps> = ({
  account,
  onClose,
  onEdit,
  onOpenSession,
  onCopyFeedback
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [copiedPass, setCopiedPass] = useState(false);
  const [copiedUser, setCopiedUser] = useState(false);

  if (!account) return null;

  const meta = getServiceMetadata(account.service);
  const daysOld = Math.max(
    0,
    Math.floor((Date.now() - new Date(account.lastPasswordChange).getTime()) / 86400000)
  );

  const isOld = daysOld > 90;
  const isWeak = account.password.length < 12;

  const handleCopyUser = () => {
    navigator.clipboard.writeText(account.username);
    setCopiedUser(true);
    onCopyFeedback(`Copied username "${account.username}"`);
    setTimeout(() => setCopiedUser(false), 2000);
  };

  const handleCopyPass = () => {
    navigator.clipboard.writeText(account.password);
    setCopiedPass(true);
    onCopyFeedback(`Copied password for "${account.name}"`);
    setTimeout(() => setCopiedPass(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#060A15]/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-lg aegis-card-elevated rounded-2xl shadow-modal overflow-hidden flex flex-col animate-scale-in">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1E2C4F] bg-[#080D1C]/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandAvatar service={account.service} size="md" />
            <div>
              <h2 className="text-sm font-bold text-[#F3F6FF]">{account.name}</h2>
              <p className="text-[11px] text-[#6E7FA3]">{meta.label} Security Overview</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-transparent hover:border-[#1E2C4F] hover:bg-[#151D34] text-[#6E7FA3] hover:text-[#F3F6FF] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[70vh]">
          {/* Security Status Badge */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
            <div className="flex items-center gap-2.5">
              {!isWeak && !isOld ? (
                <ShieldCheck className="w-5 h-5 text-[#12D99B]" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-[#FFB52E]" />
              )}
              <div>
                <div className="text-xs font-semibold text-[#F3F6FF]">
                  {!isWeak && !isOld ? 'Optimal Security State' : 'Security Attention Recommended'}
                </div>
                <div className="text-[11px] text-[#6E7FA3]">
                  Last rotated: {new Date(account.lastPasswordChange).toLocaleDateString()} ({daysOld}d ago)
                </div>
              </div>
            </div>

            <span
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
                !isWeak && !isOld
                  ? 'bg-[#12D99B]/10 text-[#12D99B] border-[#12D99B]/28'
                  : 'bg-[#FFB52E]/10 text-[#FFB52E] border-[#FFB52E]/28'
              }`}
            >
              {!isWeak && !isOld ? 'Secure' : 'Needs Update'}
            </span>
          </div>

          {/* Username / Account Identifier */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A5B1CE]">
              Username / Account Identifier
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1 px-3 py-2.5 rounded-xl bg-[#0A1020] border border-[#1E2C4F] text-xs font-mono text-[#F3F6FF] truncate">
                {account.username}
              </div>
              <button
                type="button"
                onClick={handleCopyUser}
                className="px-3 py-2.5 rounded-xl aegis-btn-secondary text-xs flex items-center gap-1.5 shrink-0"
              >
                {copiedUser ? <Check className="w-3.5 h-3.5 text-[#12D99B]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedUser ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Active Vault Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#A5B1CE]">
                Active Encrypted Password
              </label>
              <span className="text-[11px] font-mono text-[#6E7FA3]">
                Length: {account.password.length} chars
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  readOnly
                  value={account.password}
                  className="w-full aegis-input px-3 py-2.5 pr-10 rounded-xl text-xs font-mono select-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6E7FA3] hover:text-[#F3F6FF] p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyPass}
                className="px-3 py-2.5 rounded-xl aegis-btn-secondary text-xs flex items-center gap-1.5 shrink-0"
              >
                {copiedPass ? <Check className="w-3.5 h-3.5 text-[#12D99B]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedPass ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Strength Analysis */}
          <div className="p-3.5 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
            <PasswordStrengthIndicator password={account.password} />
          </div>

          {/* URLs */}
          <div className="space-y-2 text-xs">
            {account.loginUrl && (
              <div className="flex items-center justify-between text-[#6E7FA3]">
                <span>Sign-In Portal:</span>
                <a
                  href={account.loginUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#258BFF] hover:underline flex items-center gap-1 truncate max-w-[260px]"
                >
                  <span className="truncate">{account.loginUrl}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
            )}
            {account.passwordPageUrl && (
              <div className="flex items-center justify-between text-[#6E7FA3]">
                <span>Password Change URL:</span>
                <a
                  href={account.passwordPageUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#258BFF] hover:underline flex items-center gap-1 truncate max-w-[260px]"
                >
                  <span className="truncate">{account.passwordPageUrl}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#1E2C4F] bg-[#080D1C]/80 flex items-center justify-between">
          {onOpenSession ? (
            <button
              type="button"
              onClick={() => {
                onOpenSession(account.id);
                onClose();
              }}
              className="px-4 py-2 rounded-xl aegis-btn-primary text-xs font-semibold flex items-center gap-2"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Launch Browser Session</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onEdit(account);
                  onClose();
                }}
                className="px-3.5 py-2 rounded-xl aegis-btn-secondary text-xs font-medium flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl aegis-btn-secondary text-xs font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
