import React, { useState } from 'react';
import { AccountExecutionResult, getServiceMetadata } from '../../types';
import { BrandAvatar, StatusBadge } from '../ui/primitives';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Maximize2,
  X,
  ShieldCheck,
  FlaskConical,
  Copy,
  Check
} from 'lucide-react';

interface FinalSummaryReportProps {
  results: AccountExecutionResult[];
  startTime?: number;
  endTime?: number;
  onClose: () => void;
}

export const FinalSummaryReport: React.FC<FinalSummaryReportProps> = ({
  results,
  startTime,
  endTime,
  onClose
}) => {
  const [previewScreenshot, setPreviewScreenshot] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const total = results.length;
  const successCount = results.filter((r) => r.status === 'success').length;
  const dryRunCount = results.filter((r) => r.status === 'dry_run_success').length;
  const skippedCount = results.filter((r) => r.status === 'skipped').length;
  const requiresActionCount = results.filter((r) => r.status === 'requires_action').length;
  const failedCount = results.filter((r) => r.status === 'failed').length;

  const durationSec =
    startTime && endTime ? Math.max(1, Math.round((endTime - startTime) / 1000)) : 0;
  const mins = Math.floor(durationSec / 60);
  const secs = durationSec % 60;

  const copyNewPass = (id: string, pass: string) => {
    navigator.clipboard.writeText(pass);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const renderBadge = (status: AccountExecutionResult['status']) => {
    switch (status) {
      case 'success':
        return <StatusBadge variant="success" label="Updated & Synced" dot />;
      case 'dry_run_success':
        return <StatusBadge variant="accent" label="Dry Run Verified" dot />;
      case 'requires_action':
        return <StatusBadge variant="warning" label="Manual Action Needed" dot />;
      case 'skipped':
        return <StatusBadge variant="neutral" label="Skipped" dot />;
      default:
        return <StatusBadge variant="danger" label="Failed" dot />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#060A15]/85 backdrop-blur-md flex items-center justify-center p-6 animate-fade-in">
      <div className="w-full max-w-4xl aegis-card-elevated rounded-2xl shadow-modal overflow-hidden flex flex-col max-h-[88vh] animate-scale-in">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1E2C4F] bg-[#080D1C] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#12D99B]/15 border border-[#12D99B]/35 flex items-center justify-center text-[#12D99B]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#F3F6FF]">
                Batch Password Operation Report
              </h2>
              <p className="text-xs text-[#A5B1CE] mt-0.5">
                Processed {total} account(s) in {mins > 0 ? `${mins}m ` : ''}
                {secs}s
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6E7FA3] hover:text-[#F3F6FF] hover:bg-[#151D34]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary Metrics Strip */}
        <div className="px-6 py-4 bg-[#080D1C]/60 border-b border-[#1E2C4F] grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
            <div className="text-[11px] text-[#12D99B] flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Updated</span>
            </div>
            <div className="text-xl font-bold font-mono text-[#F3F6FF] mt-1">{successCount}</div>
          </div>

          <div className="p-3 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
            <div className="text-[11px] text-[#60A5FA] flex items-center gap-1.5 font-medium">
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Dry Run</span>
            </div>
            <div className="text-xl font-bold font-mono text-[#F3F6FF] mt-1">{dryRunCount}</div>
          </div>

          <div className="p-3 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
            <div className="text-[11px] text-[#FFB52E] flex items-center gap-1.5 font-medium">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Manual Action</span>
            </div>
            <div className="text-xl font-bold font-mono text-[#F3F6FF] mt-1">
              {requiresActionCount}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
            <div className="text-[11px] text-[#A5B1CE] flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5" />
              <span>Skipped</span>
            </div>
            <div className="text-xl font-bold font-mono text-[#F3F6FF] mt-1">{skippedCount}</div>
          </div>

          <div className="p-3 rounded-xl bg-[#0A1020] border border-[#1E2C4F]">
            <div className="text-[11px] text-[#F04472] flex items-center gap-1.5 font-medium">
              <XCircle className="w-3.5 h-3.5" />
              <span>Failed</span>
            </div>
            <div className="text-xl font-bold font-mono text-[#F3F6FF] mt-1">{failedCount}</div>
          </div>
        </div>

        {/* Detailed Account Results Table */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="rounded-xl border border-[#1E2C4F] overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0E1529] text-[#6E7FA3] uppercase text-[10px] font-bold tracking-wider border-b border-[#1E2C4F]">
                <tr>
                  <th className="py-3 px-4">Account &amp; Service</th>
                  <th className="py-3 px-4">Outcome</th>
                  <th className="py-3 px-4">Details / Diagnostic</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2C4F]/60">
                {results.map((r, idx) => {
                  const meta = getServiceMetadata(r.service);
                  return (
                    <tr key={`${r.accountId}-${idx}`} className="hover:bg-[#151D34]/50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <BrandAvatar service={r.service} size="sm" />
                          <div>
                            <div className="font-semibold text-[#F3F6FF]">{r.accountName}</div>
                            <div className="text-[11px] text-[#6E7FA3]">{meta.label}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">{renderBadge(r.status)}</td>

                      <td className="py-3 px-4 text-[#A5B1CE] max-w-sm">
                        {r.status === 'success' && (
                          <span className="text-[#12D99B]">
                            New password encrypted and synced to local vault.
                          </span>
                        )}
                        {r.status === 'dry_run_success' && (
                          <span className="text-[#60A5FA]">
                            Authentication and password form navigation verified.
                          </span>
                        )}
                        {r.error && (
                          <div>
                            {r.errorStep && (
                              <span className="font-mono text-[10px] text-[#FFB52E] mr-1.5">
                                [{r.errorStep}]
                              </span>
                            )}
                            <span>{r.error}</span>
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {r.newPassword && (
                            <button
                              type="button"
                              onClick={() => copyNewPass(r.accountId, r.newPassword!)}
                              className="px-2.5 py-1 rounded-lg aegis-btn-secondary text-[11px] font-medium flex items-center gap-1"
                            >
                              {copiedId === r.accountId ? (
                                <>
                                  <Check className="w-3 h-3 text-[#12D99B]" />
                                  <span className="text-[#12D99B]">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3 text-[#258BFF]" />
                                  <span>Copy Key</span>
                                </>
                              )}
                            </button>
                          )}

                          {r.screenshotPath && (
                            <button
                              type="button"
                              onClick={() => setPreviewScreenshot(r.screenshotPath!)}
                              className="px-2.5 py-1 rounded-lg aegis-btn-secondary text-[11px] font-medium text-[#60A5FA] flex items-center gap-1"
                            >
                              <Maximize2 className="w-3 h-3" />
                              <span>Screenshot</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#1E2C4F] bg-[#080D1C] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl aegis-btn-primary text-xs font-semibold"
          >
            Done &amp; Return to Workspace
          </button>
        </div>
      </div>

      {/* Diagnostic Failure Screenshot Viewer */}
      {previewScreenshot && (
        <div className="fixed inset-0 z-50 bg-[#060A15]/90 backdrop-blur-md flex items-center justify-center p-6">
          <div className="w-full max-w-3xl aegis-card-elevated rounded-2xl overflow-hidden shadow-modal">
            <div className="px-5 py-3.5 border-b border-[#1E2C4F] bg-[#080D1C] flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#F3F6FF]">
                Diagnostic Failure Screenshot
              </h4>
              <button
                type="button"
                onClick={() => setPreviewScreenshot(null)}
                className="p-1.5 rounded-lg text-[#6E7FA3] hover:text-[#F3F6FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-[#060A15] max-h-[70vh] overflow-auto flex items-center justify-center">
              <img
                src={`file://${previewScreenshot}`}
                alt="Failure Screenshot"
                className="max-h-[65vh] object-contain rounded-xl border border-[#1E2C4F]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
