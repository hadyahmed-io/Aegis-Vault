import React from 'react';
import { AlertTriangle, ArrowRight } from 'lucide-react';

interface ReuseWarningModalProps {
  reusedAccountsCount: number;
  onProceed: () => void;
  onCancel: () => void;
}

export const ReuseWarningModal: React.FC<ReuseWarningModalProps> = ({
  reusedAccountsCount,
  onProceed,
  onCancel
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#060A15]/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-md aegis-card-elevated border-[#FFB52E]/40 rounded-2xl p-6 shadow-modal animate-scale-in">
        <div className="flex items-start gap-3.5 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#FFB52E]/15 border border-[#FFB52E]/35 flex items-center justify-center text-[#FFB52E] shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#F3F6FF]">
              Password Reuse Advisory
            </h3>
            <p className="text-xs text-[#FFB52E] mt-0.5">
              Historical Key Match Detected
            </p>
          </div>
        </div>

        <p className="text-xs text-[#A5B1CE] leading-relaxed mb-6">
          The target password matches the current or remembered encrypted password history for{' '}
          <strong className="text-[#F3F6FF] font-semibold">
            {reusedAccountsCount} selected account(s)
          </strong>
          . Reusing previously rotated credentials degrades account isolation and increases credential-stuffing exposure.
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#1E2C4F]">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 rounded-xl aegis-btn-secondary text-xs font-medium"
          >
            Choose Different Password
          </button>

          <button
            type="button"
            onClick={onProceed}
            className="px-4 py-2 rounded-xl bg-[#FFB52E] hover:bg-[#FFC454] text-[#060A15] font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <span>Proceed Anyway</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
