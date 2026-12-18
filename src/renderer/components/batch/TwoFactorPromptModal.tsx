import React, { useState } from 'react';
import { SecurityChallengeEvent, getServiceMetadata } from '../../types';
import { BrandAvatar, StatusBadge } from '../ui/primitives';
import {
  Play,
  AlertCircle,
  Copy,
  Check,
  CheckCircle2,
  SkipForward,
  Wand2,
  RefreshCw
} from 'lucide-react';

interface TwoFactorPromptModalProps {
  challenge: SecurityChallengeEvent;
  onResume: (action?: 'resume' | 'manual_success' | 'skip') => void;
  onAutoFillNow: () => Promise<boolean>;
}

export const TwoFactorPromptModal: React.FC<TwoFactorPromptModalProps> = ({
  challenge,
  onResume,
  onAutoFillNow
}) => {
  const [copiedCurrent, setCopiedCurrent] = useState(false);
  const [copiedNew, setCopiedNew] = useState(false);
  const [autoFillStatus, setAutoFillStatus] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const meta = getServiceMetadata(challenge.service);

  const copyCurrent = () => {
    if (challenge.currentPassword) {
      navigator.clipboard.writeText(challenge.currentPassword);
      setCopiedCurrent(true);
      setTimeout(() => setCopiedCurrent(false), 2000);
    }
  };

  const copyNew = () => {
    if (challenge.targetNewPassword) {
      navigator.clipboard.writeText(challenge.targetNewPassword);
      setCopiedNew(true);
      setTimeout(() => setCopiedNew(false), 2000);
    }
  };

  const handleAutoFill = async () => {
    const ok = await onAutoFillNow();
    setAutoFillStatus({
      ok,
      text: ok
        ? 'Visible password inputs in the browser have been populated.'
        : 'No visible password inputs detected on the current browser screen yet.'
    });
    setTimeout(() => setAutoFillStatus(null), 3500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#060A15]/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-xl aegis-card-elevated rounded-2xl shadow-modal overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1E2C4F] bg-[#080D1C] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <BrandAvatar service={challenge.service} size="md" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[#F3F6FF] truncate">
                  {challenge.accountName}
                </h3>
                <span className="text-xs text-[#6E7FA3]">({meta.label})</span>
              </div>
              <p className="text-xs text-[#A5B1CE] mt-0.5">
                Human-in-the-Loop Verification Required
              </p>
            </div>
          </div>

          <StatusBadge
            variant="warning"
            label="Waiting • Auto-Watching"
            icon={<RefreshCw className="w-3 h-3 animate-spin" />}
          />
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Reason & Instructions */}
          <div className="p-4 rounded-xl bg-[#0A1020] border border-[#FFB52E]/35 space-y-2.5">
            <div className="flex items-start gap-2.5 text-[#FFB52E] text-xs font-medium leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{challenge.promptMessage}</span>
            </div>

            <p className="text-xs text-[#A5B1CE] leading-relaxed pl-6">
              <strong className="text-[#F3F6FF]">What to do next:</strong> Complete the verification step (2FA code, mobile tap, or CAPTCHA) in the open Chromium browser window. Aegis Vault polls the page every 1.5 seconds and will automatically resume as soon as the password fields appear.
            </p>
          </div>

          {/* Quick Assist Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {challenge.currentPassword && (
              <button
                type="button"
                onClick={copyCurrent}
                className="p-2.5 rounded-xl aegis-btn-secondary text-xs font-medium flex items-center justify-center gap-1.5"
              >
                {copiedCurrent ? (
                  <Check className="w-3.5 h-3.5 text-[#12D99B]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#258BFF]" />
                )}
                <span>{copiedCurrent ? 'Copied Old Pass' : 'Copy Old Password'}</span>
              </button>
            )}

            {challenge.targetNewPassword && (
              <button
                type="button"
                onClick={copyNew}
                className="p-2.5 rounded-xl aegis-btn-secondary text-xs font-medium flex items-center justify-center gap-1.5"
              >
                {copiedNew ? (
                  <Check className="w-3.5 h-3.5 text-[#12D99B]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#804DF8]" />
                )}
                <span>{copiedNew ? 'Copied New Pass' : 'Copy New Password'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleAutoFill}
              className="p-2.5 rounded-xl bg-[#258BFF]/15 hover:bg-[#258BFF]/25 border border-[#258BFF]/35 text-xs font-medium text-[#60A5FA] flex items-center justify-center gap-1.5 transition-colors"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Auto-Fill Page Now</span>
            </button>
          </div>

          {autoFillStatus && (
            <div
              className={`px-3.5 py-2 rounded-xl text-xs font-medium border ${
                autoFillStatus.ok
                  ? 'bg-[#12D99B]/12 border-[#12D99B]/30 text-[#12D99B]'
                  : 'bg-[#FFB52E]/12 border-[#FFB52E]/30 text-[#FFB52E]'
              }`}
            >
              {autoFillStatus.text}
            </div>
          )}

          {/* Resolution Actions */}
          <div className="space-y-2.5 pt-3 border-t border-[#1E2C4F]">
            <button
              type="button"
              onClick={() => onResume('resume')}
              className="w-full py-2.5 px-4 rounded-xl aegis-btn-primary text-xs font-semibold flex items-center justify-center gap-2"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Verification Complete — Resume Automation</span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onResume('manual_success')}
                className="py-2.5 px-3 rounded-xl bg-[#12D99B]/12 hover:bg-[#12D99B]/22 border border-[#12D99B]/35 text-[#12D99B] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                title="Save the new password to your local vault if you completed the submission manually in the browser"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>I Changed It Manually — Save to Vault</span>
              </button>

              <button
                type="button"
                onClick={() => onResume('skip')}
                className="py-2.5 px-3 rounded-xl aegis-btn-secondary text-xs font-medium text-[#A5B1CE] hover:text-[#F3F6FF] flex items-center justify-center gap-1.5"
              >
                <SkipForward className="w-4 h-4" />
                <span>Skip This Account</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
