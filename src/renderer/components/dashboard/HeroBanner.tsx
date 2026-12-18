import React from 'react';
import { Zap, Plus, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

interface HeroBannerProps {
  score?: number;
  totalAccounts?: number;
  weakCount?: number;
  reusedCount?: number;
  onOpenBatchChanger: () => void;
  onAddAccount: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  score = 100,
  totalAccounts = 0,
  weakCount = 0,
  reusedCount = 0,
  onOpenBatchChanger,
  onAddAccount
}) => {
  const displayScore = Math.max(0, Math.min(100, Math.round(score)));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (displayScore / 100) * circumference;

  const getHeroCopy = () => {
    if (totalAccounts === 0) {
      return {
        eyebrow: 'ENCLAVE READY • AES-256-GCM',
        headline: 'Fortify Your Digital Identity',
        subtitle:
          'Add your first accounts to activate encrypted local storage and sequential password rotation.'
      };
    }
    if (displayScore >= 80) {
      return {
        eyebrow: 'POSTURE VERIFIED • LOCAL ENCLAVE',
        headline: 'Vault Security Posture is Optimal',
        subtitle: `Monitoring ${totalAccounts} encrypted credential${
          totalAccounts === 1 ? '' : 's'
        } across isolated Playwright browser profiles.`
      };
    }
    return {
      eyebrow: 'ACTION RECOMMENDED • SECURITY AUDIT',
      headline: 'Credential Hardening Recommended',
      subtitle: `${weakCount} weak and ${reusedCount} reused password${
        reusedCount === 1 ? '' : 's'
      } detected. Launch a batch rotation to harden your vault.`
    };
  };

  const getScoreRating = () => {
    if (totalAccounts === 0) {
      return {
        label: 'Initialized',
        text: 'Ready for your first credentials',
        color: 'text-[#18D5EE]',
        gradStart: '#18D5EE',
        gradEnd: '#258BFF',
        glow: 'rgba(24, 213, 238, 0.7)'
      };
    }
    if (displayScore >= 80) {
      return {
        label: 'Excellent',
        text: 'All security checks nominal',
        color: 'text-[#12D99B]',
        gradStart: '#18D5EE',
        gradEnd: '#12D99B',
        glow: 'rgba(18, 217, 155, 0.75)'
      };
    }
    if (displayScore >= 50) {
      return {
        label: 'Good',
        text: 'Consider rotating aged keys',
        color: 'text-[#FFB52E]',
        gradStart: '#FFB52E',
        gradEnd: '#FF8A3D',
        glow: 'rgba(255, 181, 46, 0.75)'
      };
    }
    return {
      label: 'Attention Needed',
      text: 'Weak or reused keys found',
      color: 'text-[#F04472]',
      gradStart: '#F04472',
      gradEnd: '#FF789C',
      glow: 'rgba(240, 68, 114, 0.75)'
    };
  };

  const copy = getHeroCopy();
  const rating = getScoreRating();

  return (
    <div className="relative h-[210px] w-full rounded-2xl border border-[#1E2C4F] bg-gradient-to-br from-[#121B36] via-[#0E162B] to-[#090F20] overflow-hidden shadow-card flex items-center justify-between px-7 shrink-0">
      {/* Background Cyber-Art Scene */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div className="absolute -top-16 left-1/4 w-96 h-96 bg-[#258BFF]/12 rounded-full blur-3xl" />
        <div className="absolute -bottom-16 right-1/4 w-96 h-96 bg-[#18D5EE]/10 rounded-full blur-3xl" />

        {/* Architectural Cyber Perspective Grid */}
        <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="cyberGridGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#258BFF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#18D5EE" stopOpacity="0.04" />
            </linearGradient>
          </defs>
          <pattern id="heroGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="url(#cyberGridGrad)" strokeWidth="0.8" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#heroGrid)" />
        </svg>

        {/* Minimalist Architectural Security Crest Watermark */}
        <svg
          viewBox="0 0 240 200"
          className="hidden xl:block absolute right-72 bottom-0 h-[195px] opacity-25"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="120" cy="110" r="88" stroke="#258BFF" strokeOpacity="0.35" strokeDasharray="4 4" />
          <circle cx="120" cy="110" r="64" stroke="#18D5EE" strokeOpacity="0.3" />
          <path
            d="M120 50L168 72V112C168 143 147 167 120 176C93 167 72 143 72 112V72L120 50Z"
            fill="url(#crestFill)"
            stroke="#258BFF"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <defs>
            <linearGradient id="crestFill" x1="120" y1="50" x2="120" y2="176" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#258BFF" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#080D1C" stopOpacity="0.02" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Left Section: Illuminated Shield Emblem + Message + CTAs */}
      <div className="relative z-10 flex items-center gap-6 max-w-2xl">
        <div className="w-24 h-24 rounded-2xl bg-gradient-to-b from-[#18D5EE]/15 via-[#12D99B]/10 to-transparent border border-[#18D5EE]/35 p-2.5 flex items-center justify-center shrink-0 shadow-[0_0_28px_rgba(24,213,238,0.22),inset_0_1px_0_rgba(255,255,255,0.1)]">
          <svg
            viewBox="0 0 24 24"
            className="w-14 h-14 filter drop-shadow-[0_0_10px_#12D99B]"
            fill="none"
          >
            <defs>
              <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#18D5EE" />
                <stop offset="100%" stopColor="#12D99B" />
              </linearGradient>
            </defs>
            <path
              d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
              stroke="url(#shieldGrad)"
              strokeWidth="1.8"
              fill="rgba(18, 217, 155, 0.12)"
            />
            <path
              d="M8.5 11.5L11 14l5-5"
              stroke="url(#shieldGrad)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="space-y-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold tracking-widest text-[#18D5EE] uppercase mb-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{copy.eyebrow}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#F3F6FF] tracking-tight">
              {copy.headline}
            </h2>
            <p className="text-xs sm:text-[13px] text-[#A5B1CE] mt-1 font-medium leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-3 pt-0.5">
            <button
              type="button"
              onClick={onOpenBatchChanger}
              className="px-5 py-2.5 rounded-xl btn-electric-blue text-xs font-semibold flex items-center gap-2"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Batch Password Change</span>
            </button>

            <button
              type="button"
              onClick={onAddAccount}
              className="px-4 py-2.5 rounded-xl aegis-btn-secondary text-xs font-semibold flex items-center gap-2"
            >
              <Plus className="w-3.5 h-3.5 text-[#258BFF]" />
              <span>Add Account</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right Section: Circular Security Score Panel */}
      <div className="relative z-10 flex items-center gap-5 shrink-0 bg-[#080D1C]/88 backdrop-blur-md border border-[#1E2C4F] rounded-2xl p-4 shadow-elevated">
        <div className="relative flex items-center justify-center">
          <svg className="w-24 h-24 transform -rotate-90">
            <defs>
              <linearGradient id="scoreArcGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={rating.gradStart} />
                <stop offset="100%" stopColor={rating.gradEnd} />
              </linearGradient>
            </defs>
            <circle
              cx="48"
              cy="48"
              r={radius}
              stroke="#151D34"
              strokeWidth="8"
              fill="#080D1C"
            />
            <circle
              cx="48"
              cy="48"
              r={radius}
              stroke="url(#scoreArcGradient)"
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-700 ease-out"
              style={{ filter: `drop-shadow(0 0 8px ${rating.glow})` }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-extrabold text-[#F3F6FF] font-mono leading-none">
              {displayScore}
            </span>
            <span className="text-[10px] text-[#6E7FA3] font-medium mt-0.5">/100</span>
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-[10px] font-bold text-[#A5B1CE] uppercase tracking-wider">
            Security Score
          </div>
          <div className={`flex items-center gap-1.5 ${rating.color} font-bold text-base`}>
            {displayScore >= 80 ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{rating.label}</span>
          </div>
          <p className="text-[11px] text-[#6E7FA3] max-w-[140px]">{rating.text}</p>
        </div>

        <div className="hidden sm:block pl-3 border-l border-[#1E2C4F]">
          <svg width="56" height="32" viewBox="0 0 60 32" className="overflow-visible">
            <defs>
              <linearGradient id="cyanSparkGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={rating.gradStart} stopOpacity="0.4" />
                <stop offset="100%" stopColor={rating.gradStart} stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path
              d="M 0 26 Q 15 24 25 18 T 45 10 T 60 4"
              fill="none"
              stroke={rating.gradStart}
              strokeWidth="2.5"
              strokeLinecap="round"
              style={{ filter: `drop-shadow(0 0 6px ${rating.gradStart})` }}
            />
            <path
              d="M 0 26 Q 15 24 25 18 T 45 10 T 60 4 L 60 32 L 0 32 Z"
              fill="url(#cyanSparkGrad)"
            />
            <circle cx="60" cy="4" r="3" fill={rating.gradStart} />
          </svg>
        </div>
      </div>
    </div>
  );
};
