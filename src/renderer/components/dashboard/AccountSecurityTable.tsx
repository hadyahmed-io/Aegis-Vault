import React, { useState } from 'react';
import { Account, getServiceMetadata } from '../../types';
import { calculatePasswordStrength } from '../../utils/passwordUtils';
import { BrandAvatar } from '../ui/primitives';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Copy,
  MoreHorizontal,
  LayoutList,
  LayoutGrid,
  ArrowRight,
  Check,
  ExternalLink,
  Edit3,
  Trash2,
  History,
  Plus,
  KeyRound,
  RefreshCw,
  Globe
} from 'lucide-react';

interface AccountSecurityTableProps {
  accounts: Account[];
  onViewDetails: (account: Account) => void;
  onViewAll: () => void;
  onAddAccount?: () => void;
  onEditAccount?: (account: Account) => void;
  onDeleteAccount?: (account: Account) => void;
  onOpenSession?: (id: string) => void;
  onViewHistory?: (account: Account) => void;
  onCopyFeedback: (text: string) => void;
}

export const AccountSecurityTable: React.FC<AccountSecurityTableProps> = ({
  accounts,
  onViewDetails,
  onViewAll,
  onAddAccount,
  onEditAccount,
  onDeleteAccount,
  onOpenSession,
  onViewHistory,
  onCopyFeedback
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyAccount = (e: React.MouseEvent, acc: Account) => {
    e.stopPropagation();
    navigator.clipboard.writeText(acc.username);
    setCopiedId(acc.id);
    onCopyFeedback(`Copied "${acc.username}" to clipboard`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const renderSegmentedBar = (password: string) => {
    const strength = calculatePasswordStrength(password);
    const activeSegments =
      strength.score < 30 ? 1 : strength.score < 50 ? 2 : strength.score < 70 ? 3 : strength.score < 85 ? 4 : 5;
    const labelColor =
      strength.score < 30
        ? 'text-[#F04472]'
        : strength.score < 50
        ? 'text-[#FF8A3D]'
        : strength.score < 70
        ? 'text-[#FFB52E]'
        : strength.score < 85
        ? 'text-[#12D99B]'
        : 'text-[#18D5EE]';

    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={`w-3 h-1.5 rounded-sm ${
                i < activeSegments ? strength.color : 'bg-[#151D34]'
              }`}
            />
          ))}
        </div>
        <span className={`text-[11px] font-semibold ${labelColor}`}>
          {strength.label}
        </span>
      </div>
    );
  };

  const renderStatus = (acc: Account) => {
    const daysOld = Math.max(
      0,
      Math.floor((Date.now() - new Date(acc.lastPasswordChange).getTime()) / 86400000)
    );
    const needsUpdate =
      acc.status === 'requires_action' ||
      acc.status === 'failed' ||
      daysOld > 90 ||
      acc.password.length < 8;

    if (needsUpdate) {
      return (
        <div className="inline-flex items-center gap-1.5 text-[#FFB52E] font-medium text-xs">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Needs Update</span>
        </div>
      );
    }
    return (
      <div className="inline-flex items-center gap-1.5 text-[#12D99B] font-medium text-xs">
        <CheckCircle2 className="w-3.5 h-3.5" />
        <span>Secure</span>
      </div>
    );
  };

  const getRelativeTime = (isoString: string) => {
    const days = Math.max(
      0,
      Math.floor((Date.now() - new Date(isoString).getTime()) / 86400000)
    );
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    if (days < 30) return `${Math.floor(days / 7)}w ago`;
    return `${Math.floor(days / 30)}mo ago`;
  };

  const renderEmptyShowcase = () => (
    <div className="p-8 flex flex-col items-center text-center">
      <div className="w-12 h-12 rounded-2xl bg-[#258BFF]/15 border border-[#258BFF]/35 flex items-center justify-center text-[#258BFF] shadow-[0_0_24px_rgba(37,139,255,0.2)] mb-3.5">
        <KeyRound className="w-5 h-5" />
      </div>
      <h4 className="text-sm font-bold text-[#F3F6FF]">Your Local Enclave is Empty</h4>
      <p className="text-xs text-[#A5B1CE] mt-1 max-w-md leading-relaxed">
        Store encrypted credentials for 35+ supported platforms and automate sequential password rotations with persistent Playwright sessions.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full max-w-xl my-5 text-left">
        <div className="p-3 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-[#F3F6FF]">
            <span className="w-4 h-4 rounded-full bg-[#258BFF]/20 text-[#258BFF] font-mono text-[10px] flex items-center justify-center">
              1
            </span>
            <span>Add Credentials</span>
          </div>
          <p className="text-[10px] text-[#6E7FA3] mt-1">
            Encrypted immediately with AES-256-GCM on disk.
          </p>
        </div>

        <div className="p-3 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-[#F3F6FF]">
            <Globe className="w-3.5 h-3.5 text-[#18D5EE]" />
            <span>Open Session</span>
          </div>
          <p className="text-[10px] text-[#6E7FA3] mt-1">
            Sign in once inside an isolated Chromium profile.
          </p>
        </div>

        <div className="p-3 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-[#F3F6FF]">
            <RefreshCw className="w-3.5 h-3.5 text-[#12D99B]" />
            <span>Auto Rotate</span>
          </div>
          <p className="text-[10px] text-[#6E7FA3] mt-1">
            Batch update passwords with 2FA pause protection.
          </p>
        </div>
      </div>

      {onAddAccount && (
        <button
          type="button"
          onClick={onAddAccount}
          className="px-4 py-2 rounded-xl aegis-btn-primary text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Your First Account</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="flex-1 aegis-card rounded-2xl overflow-hidden flex flex-col justify-between">
      {/* Table Header Controls */}
      <div className="px-5 py-3.5 border-b border-[#1E2C4F] flex items-center justify-between bg-[#0E1529]/60">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#18D5EE]/15 border border-[#18D5EE]/30 flex items-center justify-center text-[#18D5EE]">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-[#F3F6FF]">
            Account Security Overview
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs font-semibold text-[#258BFF] hover:text-[#18D5EE] flex items-center gap-1 transition-colors"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* List / Grid Toggle */}
          <div className="flex items-center bg-[#080D1C] p-0.5 rounded-lg border border-[#1E2C4F]">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1 rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-[#151D34] text-[#F3F6FF] shadow-sm'
                  : 'text-[#6E7FA3] hover:text-[#F3F6FF]'
              }`}
              title="List View"
            >
              <LayoutList className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1 rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#151D34] text-[#F3F6FF] shadow-sm'
                  : 'text-[#6E7FA3] hover:text-[#F3F6FF]'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Table / Grid Content */}
      {accounts.length === 0 ? (
        renderEmptyShowcase()
      ) : viewMode === 'list' ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0E1529] text-[#6E7FA3] uppercase text-[10px] font-bold tracking-wider border-b border-[#1E2C4F]">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Service</th>
                <th className="py-2.5 px-4 font-semibold">Account</th>
                <th className="py-2.5 px-4 font-semibold">Password Strength</th>
                <th className="py-2.5 px-4 font-semibold">Last Change</th>
                <th className="py-2.5 px-4 font-semibold">Status</th>
                <th className="py-2.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2C4F]/60">
              {accounts.slice(0, 10).map((acc) => {
                const meta = getServiceMetadata(acc.service);
                return (
                  <tr
                    key={acc.id}
                    onClick={() => onViewDetails(acc)}
                    className="hover:bg-[#151D34]/60 transition-colors cursor-pointer group"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <BrandAvatar service={acc.service} size="sm" />
                        <div>
                          <div className="font-bold text-[#F3F6FF]">{meta.label}</div>
                          <div className="text-[10px] text-[#6E7FA3]">{acc.name}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 font-mono text-xs text-[#A5B1CE]">
                      {acc.username}
                    </td>

                    <td className="py-3 px-4">{renderSegmentedBar(acc.password)}</td>

                    <td className="py-3 px-4 text-[#A5B1CE]">
                      {getRelativeTime(acc.lastPasswordChange)}
                    </td>

                    <td className="py-3 px-4">{renderStatus(acc)}</td>

                    <td
                      className="py-3 px-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5 relative">
                        <button
                          type="button"
                          onClick={() => onViewDetails(acc)}
                          className="p-1.5 rounded-lg aegis-btn-secondary text-[#A5B1CE] hover:text-[#F3F6FF]"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleCopyAccount(e, acc)}
                          className="p-1.5 rounded-lg aegis-btn-secondary text-[#A5B1CE] hover:text-[#258BFF]"
                          title="Copy Username"
                        >
                          {copiedId === acc.id ? (
                            <Check className="w-3.5 h-3.5 text-[#12D99B]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <div className="relative">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveMenuId(activeMenuId === acc.id ? null : acc.id)
                            }
                            className="p-1.5 rounded-lg aegis-btn-secondary text-[#A5B1CE] hover:text-[#F3F6FF]"
                            title="More Actions"
                          >
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </button>

                          {activeMenuId === acc.id && (
                            <div className="absolute right-0 mt-1.5 w-48 aegis-card-elevated rounded-xl shadow-modal py-1.5 z-30 animate-scale-in text-left">
                              {onEditAccount && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    onEditAccount(acc);
                                  }}
                                  className="w-full px-3 py-1.5 text-xs text-[#F3F6FF] hover:bg-[#1F2D52] flex items-center gap-2"
                                >
                                  <Edit3 className="w-3.5 h-3.5 text-[#258BFF]" />
                                  <span>Edit Account</span>
                                </button>
                              )}

                              {onOpenSession && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    onOpenSession(acc.id);
                                  }}
                                  className="w-full px-3 py-1.5 text-xs text-[#F3F6FF] hover:bg-[#1F2D52] flex items-center gap-2"
                                >
                                  <ExternalLink className="w-3.5 h-3.5 text-[#18D5EE]" />
                                  <span>Open Browser Session</span>
                                </button>
                              )}

                              {onViewHistory && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    onViewHistory(acc);
                                  }}
                                  className="w-full px-3 py-1.5 text-xs text-[#F3F6FF] hover:bg-[#1F2D52] flex items-center gap-2"
                                >
                                  <History className="w-3.5 h-3.5 text-[#804DF8]" />
                                  <span>Audit Logs</span>
                                </button>
                              )}

                              {onDeleteAccount && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    onDeleteAccount(acc);
                                  }}
                                  className="w-full px-3 py-1.5 text-xs text-[#F04472] hover:bg-[#F04472]/12 flex items-center gap-2 border-t border-[#1E2C4F] mt-1 pt-2"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {accounts.slice(0, 6).map((acc) => {
            const meta = getServiceMetadata(acc.service);
            return (
              <div
                key={acc.id}
                onClick={() => onViewDetails(acc)}
                className="p-3.5 rounded-xl bg-[#0A1020] border border-[#1E2C4F] hover:border-[#258BFF]/45 cursor-pointer transition-all space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <BrandAvatar service={acc.service} size="sm" />
                    <div>
                      <div className="font-bold text-xs text-[#F3F6FF]">{meta.label}</div>
                      <div className="text-[10px] text-[#6E7FA3]">{acc.name}</div>
                    </div>
                  </div>
                  {renderStatus(acc)}
                </div>

                <div className="text-xs font-mono text-[#A5B1CE] bg-[#11182C] px-2.5 py-1.5 rounded-lg border border-[#1E2C4F]/80 truncate">
                  {acc.username}
                </div>

                <div className="flex items-center justify-between pt-1">
                  {renderSegmentedBar(acc.password)}
                  <span className="text-[10px] text-[#6E7FA3]">
                    {getRelativeTime(acc.lastPasswordChange)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Table Footer Summary */}
      <div className="px-5 py-2.5 border-t border-[#1E2C4F] bg-[#0E1529]/60 flex items-center justify-between text-[11px] text-[#6E7FA3]">
        <span>
          Showing {accounts.length} monitored {accounts.length === 1 ? 'account' : 'accounts'} in local vault
        </span>
        <button
          type="button"
          onClick={onViewAll}
          className="text-[#258BFF] hover:text-[#18D5EE] font-medium transition-colors"
        >
          Manage All Accounts ({accounts.length})
        </button>
      </div>
    </div>
  );
};
