import React, { useState, useMemo } from 'react';
import { AuditLog } from '../../types';
import { StatusBadge, SearchInput, EmptyState } from '../ui/primitives';
import {
  Activity,
  Maximize2,
  X,
  Clock,
  ShieldCheck,
  RefreshCw,
  Database,
  AlertTriangle
} from 'lucide-react';

interface AuditLogsViewProps {
  logs: AuditLog[];
}

const formatOperationLabel = (op: string) => {
  const map: Record<string, string> = {
    vault_setup: 'Vault Initialized',
    vault_unlock: 'Vault Unlocked',
    vault_unlock_fail: 'Unlock Failed',
    vault_lock: 'Vault Locked',
    save_account: 'Account Saved',
    delete_account: 'Account Deleted',
    password_change_success: 'Password Rotated',
    backup_export: 'Backup Exported',
    backup_import: 'Backup Restored',
    VAULT_BACKUP: 'Backup Created',
    PASSWORD_ROTATED: 'Password Rotated',
    POLICY_AUDIT: 'Policy Audit',
    SESSION_VERIFIED: 'Session Verified'
  };
  return map[op] || op;
};

export const AuditLogsView: React.FC<AuditLogsViewProps> = ({ logs }) => {
  const [filter, setFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'success' | 'warning' | 'failure' | 'info'>('all');
  const [previewScreenshot, setPreviewScreenshot] = useState<string | null>(null);

  const summary = useMemo(
    () => ({
      total: logs.length,
      rotations: logs.filter((l) => l.operation.includes('password') || l.operation.includes('ROTATED')).length,
      backups: logs.filter((l) => l.operation.includes('backup') || l.operation.includes('BACKUP')).length,
      alerts: logs.filter((l) => l.status === 'warning' || l.status === 'failure').length
    }),
    [logs]
  );

  const filtered = logs.filter((l) => {
    if (statusFilter !== 'all' && l.status !== statusFilter) return false;
    if (!filter) return true;
    const q = filter.toLowerCase();
    return (
      l.operation.toLowerCase().includes(q) ||
      formatOperationLabel(l.operation).toLowerCase().includes(q) ||
      l.details.toLowerCase().includes(q) ||
      (l.accountName && l.accountName.toLowerCase().includes(q))
    );
  });

  const renderStatusBadge = (status: AuditLog['status']) => {
    switch (status) {
      case 'success':
        return <StatusBadge variant="success" label="Success" dot />;
      case 'failure':
        return <StatusBadge variant="danger" label="Failed" dot />;
      case 'warning':
        return <StatusBadge variant="warning" label="Warning" dot />;
      default:
        return <StatusBadge variant="accent" label="Info" dot />;
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto space-y-5 overflow-y-auto h-full">
      {/* 4-Tile Audit KPI Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="aegis-card rounded-xl p-3.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#258BFF]/15 border border-[#258BFF]/30 flex items-center justify-center text-[#258BFF]">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <div className="text-lg font-bold font-mono text-[#F3F6FF]">{summary.total}</div>
            <div className="text-[11px] text-[#6E7FA3]">Total Events</div>
          </div>
        </div>

        <div className="aegis-card rounded-xl p-3.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#12D99B]/15 border border-[#12D99B]/30 flex items-center justify-center text-[#12D99B]">
            <RefreshCw className="w-4 h-4" />
          </div>
          <div>
            <div className="text-lg font-bold font-mono text-[#F3F6FF]">{summary.rotations}</div>
            <div className="text-[11px] text-[#6E7FA3]">Key Rotations</div>
          </div>
        </div>

        <div className="aegis-card rounded-xl p-3.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#804DF8]/15 border border-[#804DF8]/30 flex items-center justify-center text-[#B794FF]">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <div className="text-lg font-bold font-mono text-[#F3F6FF]">{summary.backups}</div>
            <div className="text-[11px] text-[#6E7FA3]">Snapshots</div>
          </div>
        </div>

        <div className="aegis-card rounded-xl p-3.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#FFB52E]/15 border border-[#FFB52E]/30 flex items-center justify-center text-[#FFB52E]">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <div className="text-lg font-bold font-mono text-[#F3F6FF]">{summary.alerts}</div>
            <div className="text-[11px] text-[#6E7FA3]">Warnings / Errors</div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="aegis-card rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { id: 'all', label: `All Events (${logs.length})` },
              {
                id: 'success',
                label: `Succeeded (${logs.filter((l) => l.status === 'success').length})`
              },
              {
                id: 'warning',
                label: `Warnings (${logs.filter((l) => l.status === 'warning').length})`
              },
              {
                id: 'failure',
                label: `Failures (${logs.filter((l) => l.status === 'failure').length})`
              }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                statusFilter === tab.id
                  ? 'bg-[#192440] text-[#F3F6FF] border border-[#283A66] shadow-sm'
                  : 'text-[#A5B1CE] hover:text-[#F3F6FF] hover:bg-[#151D34] border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-72">
          <SearchInput
            value={filter}
            onChange={setFilter}
            placeholder="Filter by account, event, or details..."
          />
        </div>
      </div>

      {/* Activity Table */}
      <div className="aegis-card rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<ShieldCheck className="w-5 h-5" />}
              title="No Activity Records Found"
              description={
                logs.length === 0
                  ? 'Vault operations, password rotations, backups, and security events will be recorded here automatically.'
                  : 'No audit log entries match your current filter criteria.'
              }
              actionLabel={filter || statusFilter !== 'all' ? 'Reset Filters' : undefined}
              onAction={
                filter || statusFilter !== 'all'
                  ? () => {
                      setFilter('');
                      setStatusFilter('all');
                    }
                  : undefined
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0E1529] text-[#6E7FA3] uppercase text-[10px] font-bold tracking-wider border-b border-[#1E2C4F]">
                <tr>
                  <th className="py-3 px-5">Timestamp</th>
                  <th className="py-3 px-4">Event Type</th>
                  <th className="py-3 px-4">Account / Target</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Event Details</th>
                  <th className="py-3 px-5 text-right">Diagnostic</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2C4F]/60">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-[#151D34]/60 transition-colors">
                    <td className="py-3 px-5 font-mono text-[11px] text-[#A5B1CE] whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-[#6E7FA3]" />
                        <span>{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="font-mono text-[11px] font-medium text-[#60A5FA] bg-[#258BFF]/12 px-2 py-0.5 rounded-md border border-[#258BFF]/28">
                        {formatOperationLabel(log.operation)}
                      </span>
                    </td>

                    <td className="py-3 px-4 font-semibold text-[#F3F6FF]">
                      {log.accountName || <span className="text-[#6E7FA3] font-normal">System Vault</span>}
                    </td>

                    <td className="py-3 px-4">{renderStatusBadge(log.status)}</td>

                    <td className="py-3 px-4 text-[#A5B1CE] max-w-md truncate" title={log.details}>
                      {log.details}
                    </td>

                    <td className="py-3 px-5 text-right">
                      {log.screenshotPath ? (
                        <button
                          type="button"
                          onClick={() => setPreviewScreenshot(log.screenshotPath!)}
                          className="px-2.5 py-1 rounded-lg aegis-btn-secondary text-[11px] font-medium text-[#60A5FA] inline-flex items-center gap-1.5"
                        >
                          <Maximize2 className="w-3 h-3" />
                          <span>Screenshot</span>
                        </button>
                      ) : (
                        <span className="text-[#6E7FA3] font-mono text-[11px]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Diagnostic Screenshot Modal */}
      {previewScreenshot && (
        <div className="fixed inset-0 z-50 bg-[#060A15]/85 backdrop-blur-md flex items-center justify-center p-6 animate-fade-in">
          <div className="w-full max-w-4xl aegis-card-elevated rounded-2xl shadow-modal overflow-hidden animate-scale-in">
            <div className="px-5 py-3.5 border-b border-[#1E2C4F] bg-[#080D1C] flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#F3F6FF]">
                Diagnostic Failure Screenshot
              </h4>
              <button
                type="button"
                onClick={() => setPreviewScreenshot(null)}
                className="p-1.5 rounded-lg text-[#6E7FA3] hover:text-[#F3F6FF] hover:bg-[#151D34]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-[#060A15] max-h-[75vh] overflow-auto flex items-center justify-center">
              <img
                src={`file://${previewScreenshot}`}
                alt="Automation Diagnostic Screenshot"
                className="rounded-xl border border-[#1E2C4F] max-h-[70vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
