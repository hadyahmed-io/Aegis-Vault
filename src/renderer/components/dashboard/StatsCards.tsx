import React from 'react';
import { Users, AlertTriangle, Clock, Target } from 'lucide-react';

interface StatsCardsProps {
  totalAccounts?: number;
  weakCount?: number;
  oldCount?: number;
  reusedCount?: number;
  onNavigateToAccounts?: () => void;
}

export const StatsCards: React.FC<StatsCardsProps> = ({
  totalAccounts = 0,
  weakCount = 0,
  oldCount = 0,
  reusedCount = 0,
  onNavigateToAccounts
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
      {/* Card 1: Total Accounts */}
      <div
        onClick={onNavigateToAccounts}
        className="aegis-card-interactive rounded-2xl p-4 flex items-center justify-between cursor-pointer group"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#1764F5]/15 border border-[#1764F5]/35 flex items-center justify-center text-[#258BFF] shadow-[0_0_14px_rgba(37,139,255,0.22)] shrink-0 group-hover:scale-105 transition-transform">
            <Users className="w-5 h-5" />
          </div>

          <div>
            <div className="text-2xl font-bold font-mono text-[#F3F6FF] leading-tight">
              {totalAccounts}
            </div>
            <div className="text-xs font-medium text-[#A5B1CE]">Total Accounts</div>
            <div className="text-[11px] font-medium text-[#18D5EE] mt-0.5">
              {totalAccounts === 0
                ? 'Ready to add accounts'
                : `${totalAccounts} encrypted ${totalAccounts === 1 ? 'record' : 'records'}`}
            </div>
          </div>
        </div>

        <div className="w-14 h-8 shrink-0">
          <svg viewBox="0 0 64 36" className="w-full h-full overflow-visible">
            <path
              d="M 2 28 Q 18 26 28 18 T 46 12 T 62 4"
              fill="none"
              stroke={totalAccounts > 0 ? '#258BFF' : '#1E2C4F'}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="62" cy="4" r="3" fill={totalAccounts > 0 ? '#258BFF' : '#1E2C4F'} />
          </svg>
        </div>
      </div>

      {/* Card 2: Weak Passwords */}
      <div
        onClick={onNavigateToAccounts}
        className="aegis-card-interactive rounded-2xl p-4 flex items-center justify-between cursor-pointer hover:border-[#F04472]/50 group"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#F04472]/15 border border-[#F04472]/35 flex items-center justify-center text-[#F04472] shadow-[0_0_14px_rgba(240,68,114,0.22)] shrink-0 group-hover:scale-105 transition-transform">
            <AlertTriangle className="w-5 h-5" />
          </div>

          <div>
            <div className="text-2xl font-bold font-mono text-[#F3F6FF] leading-tight">
              {weakCount}
            </div>
            <div className="text-xs font-medium text-[#A5B1CE]">Weak Passwords</div>
            <div className={`text-[11px] font-medium mt-0.5 ${weakCount > 0 ? 'text-[#F04472]' : 'text-[#12D99B]'}`}>
              {weakCount > 0 ? 'Requires rotation' : 'All passwords strong'}
            </div>
          </div>
        </div>

        <div className="w-14 h-8 shrink-0">
          <svg viewBox="0 0 64 36" className="w-full h-full overflow-visible">
            <path
              d="M 2 30 Q 20 28 32 20 T 48 10 T 62 4"
              fill="none"
              stroke={weakCount > 0 ? '#F04472' : '#1E2C4F'}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="62" cy="4" r="3" fill={weakCount > 0 ? '#F04472' : '#1E2C4F'} />
          </svg>
        </div>
      </div>

      {/* Card 3: Passwords > 90 Days */}
      <div
        onClick={onNavigateToAccounts}
        className="aegis-card-interactive rounded-2xl p-4 flex items-center justify-between cursor-pointer hover:border-[#FFB52E]/50 group"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#FFB52E]/15 border border-[#FFB52E]/35 flex items-center justify-center text-[#FFB52E] shadow-[0_0_14px_rgba(255,181,46,0.22)] shrink-0 group-hover:scale-105 transition-transform">
            <Clock className="w-5 h-5" />
          </div>

          <div>
            <div className="text-2xl font-bold font-mono text-[#F3F6FF] leading-tight">
              {oldCount}
            </div>
            <div className="text-xs font-medium text-[#A5B1CE] truncate max-w-[140px]">
              Passwords &gt; 90 Days
            </div>
            <div className={`text-[11px] font-medium mt-0.5 ${oldCount > 0 ? 'text-[#FFB52E]' : 'text-[#12D99B]'}`}>
              {oldCount > 0 ? 'Rotation overdue' : 'Fresh credentials'}
            </div>
          </div>
        </div>

        <div className="w-14 h-8 shrink-0">
          <svg viewBox="0 0 64 36" className="w-full h-full overflow-visible">
            <path
              d="M 2 26 Q 16 24 30 18 T 46 14 T 62 6"
              fill="none"
              stroke={oldCount > 0 ? '#FFB52E' : '#1E2C4F'}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="62" cy="6" r="3" fill={oldCount > 0 ? '#FFB52E' : '#1E2C4F'} />
          </svg>
        </div>
      </div>

      {/* Card 4: Reused Passwords */}
      <div
        onClick={onNavigateToAccounts}
        className="aegis-card-interactive rounded-2xl p-4 flex items-center justify-between cursor-pointer hover:border-[#12D99B]/50 group"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#12D99B]/15 border border-[#12D99B]/35 flex items-center justify-center text-[#12D99B] shadow-[0_0_14px_rgba(18,217,155,0.22)] shrink-0 group-hover:scale-105 transition-transform">
            <Target className="w-5 h-5" />
          </div>

          <div>
            <div className="text-2xl font-bold font-mono text-[#F3F6FF] leading-tight">
              {reusedCount}
            </div>
            <div className="text-xs font-medium text-[#A5B1CE]">Reused Passwords</div>
            <div className={`text-[11px] font-medium mt-0.5 ${reusedCount > 0 ? 'text-[#F04472]' : 'text-[#12D99B]'}`}>
              {reusedCount > 0 ? 'Duplicate keys found' : 'Unique isolation'}
            </div>
          </div>
        </div>

        <div className="w-14 h-8 shrink-0">
          <svg viewBox="0 0 64 36" className="w-full h-full overflow-visible">
            <path
              d="M 2 28 Q 18 24 32 16 T 48 10 T 62 4"
              fill="none"
              stroke={reusedCount > 0 ? '#F04472' : '#12D99B'}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="62" cy="4" r="3" fill={reusedCount > 0 ? '#F04472' : '#12D99B'} />
          </svg>
        </div>
      </div>
    </div>
  );
};
