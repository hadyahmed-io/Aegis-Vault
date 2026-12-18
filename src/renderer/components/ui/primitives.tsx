import React, { useState, useRef, useEffect } from 'react';
import { ServiceType, getServiceMetadata } from '../../types';
import { calculatePasswordStrength } from '../../utils/passwordUtils';
import {
  Search,
  X,
  AlertTriangle,
  Globe,
  MoreHorizontal
} from 'lucide-react';

// ============================================================================
// 1. BRAND AVATAR — Recognizable SVG & Styled Brand Emblems
// ============================================================================
interface BrandAvatarProps {
  service: ServiceType;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export const BrandAvatar: React.FC<BrandAvatarProps> = ({
  service,
  size = 'md',
  className = ''
}) => {
  const meta = getServiceMetadata(service);

  const sizeMap = {
    xs: 'w-6 h-6 rounded-md text-[10px]',
    sm: 'w-8 h-8 rounded-lg text-[11px]',
    md: 'w-9 h-9 rounded-xl text-xs',
    lg: 'w-11 h-11 rounded-xl text-sm'
  };

  const iconSizeMap = {
    xs: 'w-3.5 h-3.5',
    sm: 'w-4 h-4',
    md: 'w-[18px] h-[18px]',
    lg: 'w-5 h-5'
  };

  const renderGlyph = () => {
    const ic = iconSizeMap[size];
    switch (service) {
      case 'google':
        return (
          <svg viewBox="0 0 24 24" className={ic} fill="currentColor">
            <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z" />
          </svg>
        );
      case 'microsoft':
      case 'azure':
        return (
          <svg viewBox="0 0 24 24" className={ic} fill="currentColor">
            <path d="M3 3h8.5v8.5H3V3zm9.5 0H21v8.5h-8.5V3zM3 12.5h8.5V21H3v-8.5zm9.5 0H21V21h-8.5v-8.5z" />
          </svg>
        );
      case 'github':
        return (
          <svg viewBox="0 0 24 24" className={ic} fill="currentColor">
            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
          </svg>
        );
      case 'discord':
        return (
          <svg viewBox="0 0 24 24" className={ic} fill="currentColor">
            <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
          </svg>
        );
      case 'steam':
        return (
          <svg viewBox="0 0 24 24" className={ic} fill="currentColor">
            <path d="M12 2a10 10 0 0 0-9.95 9.04l5.36 2.21a2.83 2.83 0 0 1 1.6-.5c.09 0 .17 0 .26.01l2.4-3.48v-.05a3.78 3.78 0 1 1 3.78 3.78h-.09l-3.42 2.44c0 .07.01.14.01.21a2.84 2.84 0 0 1-5.62.58L2.5 14.66A10 10 0 1 0 12 2zm3.45 4.7a2.52 2.52 0 1 0 0 5.04 2.52 2.52 0 0 0 0-5.04zm-6.44 6.94a1.95 1.95 0 0 0-1.18.4l1.24.51a1.44 1.44 0 1 1-1.08 2.67l-1.2-.5a1.96 1.96 0 1 0 2.22-3.08z" />
          </svg>
        );
      case 'youtube':
        return (
          <svg viewBox="0 0 24 24" className={ic} fill="currentColor">
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
          </svg>
        );
      case 'twitter':
        return (
          <svg viewBox="0 0 24 24" className={ic} fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        );
      case 'spotify':
        return (
          <svg viewBox="0 0 24 24" className={ic} fill="currentColor">
            <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.563.387-.857.207-2.35-1.434-5.305-1.76-8.786-.963-.335.077-.67-.133-.746-.469-.077-.334.132-.67.468-.746 3.809-.87 7.076-.496 9.713 1.115.293.18.386.563.208.856zm1.224-2.723c-.226.367-.706.482-1.072.257-2.687-1.652-6.785-2.131-9.965-1.166-.413.125-.849-.106-.973-.517-.125-.413.108-.848.52-.973 3.632-1.102 8.147-.568 11.234 1.328.366.226.48.707.256 1.071zm.105-2.835C14.692 8.95 9.375 8.775 6.297 9.71c-.493.15-1.016-.128-1.166-.62-.149-.493.129-1.016.622-1.166 3.532-1.073 9.404-.865 13.115 1.338.445.264.59.838.327 1.282-.264.444-.838.59-1.28.322z" />
          </svg>
        );
      case 'epic':
        return (
          <svg viewBox="0 0 24 24" className={ic} fill="currentColor">
            <path d="M4 2h16v14.8l-8 5.2-8-5.2V2zm3.5 3.5v9l4.5 2.9 4.5-2.9v-9H7.5zM9.5 7.5h5v2h-3v1.5h2.5v2h-2.5V15h3v2h-5V7.5z" />
          </svg>
        );
      case 'cloudflare':
        return (
          <svg viewBox="0 0 24 24" className={ic} fill="currentColor">
            <path d="M16.5 16.5H6.8c-1.8 0-3.3-1.4-3.3-3.2 0-1.6 1.1-2.9 2.7-3.1.5-2.4 2.6-4.2 5.2-4.2 2.4 0 4.4 1.5 5.1 3.7.4-.1.8-.2 1.2-.2 2 0 3.6 1.6 3.6 3.5s-1.6 3.5-3.6 3.5h-1.2z" />
          </svg>
        );
      case 'gitlab':
        return (
          <svg viewBox="0 0 24 24" className={ic} fill="currentColor">
            <path d="M22.65 14.39L12 22.13 1.35 14.39a.84.84 0 0 1-.3-.94l1.22-3.78 2.44-7.51a.42.42 0 0 1 .82 0l2.44 7.51h8.06l2.44-7.51a.42.42 0 0 1 .82 0l2.44 7.51 1.22 3.78a.84.84 0 0 1-.3.94z" />
          </svg>
        );
      case 'reddit':
        return (
          <svg viewBox="0 0 24 24" className={ic} fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5.8 11.33c.02.16.03.32.03.48 0 2.46-2.61 4.45-5.83 4.45s-5.83-1.99-5.83-4.45c0-.16.01-.32.03-.48a1.48 1.48 0 0 1-.6-1.19 1.5 1.5 0 0 1 2.55-1.06c1-.72 2.38-1.18 3.91-1.24l.83-3.89a.35.35 0 0 1 .42-.27l2.75.59a1.05 1.05 0 1 1-.15.69l-2.46-.53-.74 3.47c1.49.08 2.83.53 3.81 1.24a1.5 1.5 0 0 1 2.55 1.06c0 .48-.23.91-.59 1.19z" />
          </svg>
        );
      case 'linkedin':
        return (
          <svg viewBox="0 0 24 24" className={ic} fill="currentColor">
            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
          </svg>
        );
      case 'openai':
        return (
          <svg viewBox="0 0 24 24" className={ic} fill="none" stroke="currentColor" strokeWidth="1.9">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" />
          </svg>
        );
      case 'proton':
        return (
          <svg viewBox="0 0 24 24" className={ic} fill="currentColor">
            <path d="M12 2L4 5.5v6.2c0 5.1 3.4 9.7 8 10.8 4.6-1.1 8-5.7 8-10.8V5.5L12 2zm0 4.5l4.5 2v3.3c0 2.9-1.9 5.5-4.5 6.3-2.6-.8-4.5-3.4-4.5-6.3V8.5l4.5-2z" />
          </svg>
        );
      case 'generic':
        return <Globe className={ic} />;
      default:
        return (
          <span className="font-bold tracking-tight leading-none select-none">
            {meta.label.slice(0, 2).toUpperCase()}
          </span>
        );
    }
  };

  const isDarkAccent =
    meta.color === '#171A21' || meta.color === '#24292E' || meta.color === '#313131';
  const displayAccent = service === 'steam' ? '#258BFF' : isDarkAccent ? '#F3F6FF' : meta.color;

  return (
    <div
      className={`${sizeMap[size]} flex items-center justify-center shrink-0 border shadow-sm font-semibold relative overflow-hidden ${className}`}
      style={{
        backgroundColor: `${displayAccent}1C`,
        borderColor: `${displayAccent}48`,
        color: displayAccent
      }}
    >
      {renderGlyph()}
    </div>
  );
};

// ============================================================================
// 2. STATUS BADGE
// ============================================================================
export type BadgeVariant = 'success' | 'warning' | 'danger' | 'accent' | 'violet' | 'neutral';

interface StatusBadgeProps {
  variant: BadgeVariant;
  label: string;
  dot?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  variant,
  label,
  dot = false,
  icon,
  className = ''
}) => {
  const styles: Record<BadgeVariant, string> = {
    success: 'bg-[#12D99B]/12 text-[#12D99B] border-[#12D99B]/30',
    warning: 'bg-[#FFB52E]/12 text-[#FFB52E] border-[#FFB52E]/30',
    danger: 'bg-[#F04472]/12 text-[#F04472] border-[#F04472]/30',
    accent: 'bg-[#258BFF]/12 text-[#60A5FA] border-[#258BFF]/30',
    violet: 'bg-[#804DF8]/15 text-[#B794FF] border-[#804DF8]/35',
    neutral: 'bg-[#131C33] text-[#A5B1CE] border-[#223257]'
  };

  const dotColors: Record<BadgeVariant, string> = {
    success: 'bg-[#12D99B]',
    warning: 'bg-[#FFB52E]',
    danger: 'bg-[#F04472]',
    accent: 'bg-[#258BFF]',
    violet: 'bg-[#804DF8]',
    neutral: 'bg-[#6E7FA3]'
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium border tracking-tight ${styles[variant]} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant]}`} />}
      {icon}
      <span>{label}</span>
    </span>
  );
};

// ============================================================================
// 3. PASSWORD STRENGTH INDICATOR (5-Segment Illuminated Bar)
// ============================================================================
interface PasswordStrengthIndicatorProps {
  password: string;
  showEntropy?: boolean;
  compact?: boolean;
}

export const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({
  password,
  showEntropy = true,
  compact = false
}) => {
  const strength = calculatePasswordStrength(password);

  const activeSegments =
    strength.score < 30 ? 1 : strength.score < 50 ? 2 : strength.score < 70 ? 3 : strength.score < 85 ? 4 : 5;

  const getTextColor = () => {
    if (strength.score < 30) return 'text-[#F04472]';
    if (strength.score < 50) return 'text-[#FF8A3D]';
    if (strength.score < 70) return 'text-[#FFB52E]';
    if (strength.score < 85) return 'text-[#12D99B]';
    return 'text-[#18D5EE]';
  };

  if (compact) {
    return (
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-1">
          {[0, 1, 2, 3, 4].map((idx) => (
            <span
              key={idx}
              className={`w-3 h-1.5 rounded-sm transition-colors ${
                idx < activeSegments ? strength.color : 'bg-[#192440]'
              }`}
            />
          ))}
        </div>
        <span className={`text-[11px] font-semibold shrink-0 ${getTextColor()}`}>
          {strength.label}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-[#A5B1CE]">
          Strength: <strong className={`font-semibold ${getTextColor()}`}>{strength.label}</strong>
        </span>
        {showEntropy && (
          <span className="font-mono text-[#6E7FA3]">{strength.entropy} bits entropy</span>
        )}
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {[0, 1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx < activeSegments ? strength.color : 'bg-[#0A1020] border border-[#1E2C4F]'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 4. TOGGLE SWITCH
// ============================================================================
interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  icon?: React.ReactNode;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  label,
  description,
  icon
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`w-full p-4 rounded-xl border text-left flex items-center justify-between gap-4 transition-all ${
        checked
          ? 'bg-[#131C33] border-[#258BFF]/40 shadow-[0_0_0_1px_rgba(37,139,255,0.1)]'
          : 'bg-[#0A1020] border-[#1E2C4F] hover:border-[#2C4073]'
      }`}
    >
      <div className="flex items-start gap-3 min-w-0">
        {icon && <div className="mt-0.5 shrink-0">{icon}</div>}
        <div className="min-w-0">
          <div className="text-xs font-semibold text-[#F3F6FF]">{label}</div>
          {description && (
            <p className="text-[11px] text-[#A5B1CE] mt-0.5 leading-relaxed">{description}</p>
          )}
        </div>
      </div>

      <span
        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border transition-colors duration-200 ${
          checked
            ? 'bg-[#258BFF] border-[#60A5FA]/50 shadow-[0_0_10px_rgba(37,139,255,0.45)]'
            : 'bg-[#151D34] border-[#283A66]'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transform transition-transform duration-200 mt-[2px] ${
            checked ? 'translate-x-[17px]' : 'translate-x-[2px]'
          }`}
        />
      </span>
    </button>
  );
};

// ============================================================================
// 5. SEARCH INPUT
// ============================================================================
interface SearchInputProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  shortcut?: string;
  className?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = 'Search...',
  shortcut,
  className = ''
}) => {
  return (
    <div className={`relative flex items-center ${className}`}>
      <Search className="w-3.5 h-3.5 text-[#6E7FA3] absolute left-3 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full aegis-input rounded-lg pl-9 pr-8 py-1.5 text-xs text-[#F3F6FF] placeholder-[#6E7FA3]"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute right-2.5 text-[#6E7FA3] hover:text-[#F3F6FF] p-0.5 rounded transition-colors"
          title="Clear search"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      ) : (
        shortcut && (
          <kbd className="hidden sm:inline-block absolute right-2.5 px-1.5 py-0.5 text-[10px] font-mono text-[#6E7FA3] bg-[#151D34] border border-[#223257] rounded">
            {shortcut}
          </kbd>
        )
      )}
    </div>
  );
};

// ============================================================================
// 6. EMPTY STATE
// ============================================================================
interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction
}) => {
  return (
    <div className="aegis-surface rounded-2xl p-10 text-center max-w-lg mx-auto my-6">
      <div className="w-12 h-12 rounded-xl bg-[#258BFF]/12 border border-[#258BFF]/30 flex items-center justify-center text-[#258BFF] mx-auto mb-4 shadow-[0_0_20px_rgba(37,139,255,0.2)]">
        {icon}
      </div>
      <h4 className="text-sm font-bold text-[#F3F6FF] tracking-tight">{title}</h4>
      <p className="text-xs text-[#A5B1CE] leading-relaxed mt-1.5 mb-5 max-w-sm mx-auto">
        {description}
      </p>
      {(actionLabel || secondaryActionLabel) && (
        <div className="flex items-center justify-center gap-2.5">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="px-4 py-2 rounded-xl aegis-btn-primary text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <span>{actionLabel}</span>
            </button>
          )}
          {secondaryActionLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="px-4 py-2 rounded-xl aegis-btn-secondary text-xs font-medium inline-flex items-center gap-1.5"
            >
              <span>{secondaryActionLabel}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 7. CONFIRMATION MODAL
// ============================================================================
interface ConfirmationModalProps {
  title: string;
  subtitle?: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'accent';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  title,
  subtitle,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel
}) => {
  const iconColors = {
    danger: 'bg-[#F04472]/15 border-[#F04472]/35 text-[#F04472]',
    warning: 'bg-[#FFB52E]/15 border-[#FFB52E]/35 text-[#FFB52E]',
    accent: 'bg-[#258BFF]/15 border-[#258BFF]/35 text-[#258BFF]'
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#060A15]/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-md aegis-card-elevated rounded-2xl p-6 shadow-modal animate-scale-in">
        <div className="flex items-start gap-3.5 mb-4">
          <div
            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconColors[variant]}`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#F3F6FF]">{title}</h3>
            {subtitle && <p className="text-xs text-[#A5B1CE] mt-0.5">{subtitle}</p>}
          </div>
        </div>

        <p className="text-xs text-[#A5B1CE] leading-relaxed mb-6">{description}</p>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#1E2C4F]">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl aegis-btn-secondary text-xs font-medium"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-xs font-semibold ${
              variant === 'danger' ? 'aegis-btn-danger' : 'aegis-btn-primary'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 8. COMPACT DROPDOWN MENU
// ============================================================================
export interface DropdownMenuItem {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  variant?: 'default' | 'danger';
}

interface DropdownMenuProps {
  items: DropdownMenuItem[];
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({ items }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(!open);
        }}
        className="p-1.5 rounded-lg text-[#A5B1CE] hover:text-[#F3F6FF] hover:bg-[#192440] border border-transparent hover:border-[#283A66] transition-colors"
        title="More actions"
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>

      {open && (
        <div className="absolute right-0 mt-1.5 w-48 aegis-card-elevated rounded-xl shadow-modal py-1.5 z-40 animate-scale-in">
          {items.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
                item.onClick();
              }}
              className={`w-full px-3 py-2 text-left text-xs font-medium flex items-center gap-2.5 transition-colors ${
                item.variant === 'danger'
                  ? 'text-[#F04472] hover:bg-[#F04472]/12 border-t border-[#1E2C4F] mt-1 pt-2'
                  : 'text-[#F3F6FF] hover:bg-[#1F2D52]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
