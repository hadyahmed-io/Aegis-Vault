import React, { useState } from 'react';
import { BatchExecutionState } from '../../types';
import { BrandAvatar, ConfirmationModal, StatusBadge } from '../ui/primitives';
import {
  Play,
  Pause,
  Octagon,
  RefreshCw,
  Terminal,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface BatchProgressDrawerProps {
  state: BatchExecutionState;
  onPause: () => void;
  onResume: () => void;
  onEmergencyStop: () => void;
}

export const BatchProgressDrawer: React.FC<BatchProgressDrawerProps> = ({
  state,
  onPause,
  onResume,
  onEmergencyStop
}) => {
  const [showStopConfirm, setShowStopConfirm] = useState(false);
  const [expandedLogs, setExpandedLogs] = useState(true);

  const percent =
    state.totalCount > 0 ? Math.round((state.currentIndex / state.totalCount) * 100) : 0;
  const isPaused = state.status === 'paused';

  const completedCount = state.results.filter(
    (r) => r.status === 'success' || r.status === 'dry_run_success'
  ).length;
  const failedCount = state.results.filter((r) => r.status === 'failed').length;
  const manualCount =
    state.results.filter((r) => r.status === 'requires_action').length +
    (state.requires2FA ? 1 : 0);

  const classifyLogLine = (line: string) => {
    const lower = line.toLowerCase();
    if (lower.includes('error') || lower.includes('failed')) {
      return 'text-[#F04472]';
    }
    if (lower.includes('2fa') || lower.includes('manual') || lower.includes('paused') || lower.includes('waiting')) {
      return 'text-[#FFB52E]';
    }
    if (lower.includes('success') || lower.includes('completed') || lower.includes('updated')) {
      return 'text-[#12D99B]';
    }
    return 'text-[#A5B1CE]';
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 bg-[#080D1C]/96 border-t border-[#1E2C4F] shadow-modal backdrop-blur-xl transition-all animate-slide-up">
      <div className="max-w-6xl mx-auto px-6 py-4 space-y-3.5">
        {/* Top Row: Active Account, Stage, Status Metrics & Controls */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            {state.currentService ? (
              <BrandAvatar service={state.currentService} size="md" />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-[#258BFF]/15 border border-[#258BFF]/35 flex items-center justify-center text-[#258BFF]">
                <RefreshCw
                  className={`w-4 h-4 ${state.status === 'running' ? 'animate-spin' : ''}`}
                />
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-xs text-[#F3F6FF]">
                  {state.currentAccountName
                    ? `Processing: ${state.currentAccountName}`
                    : 'Batch Operations Console'}
                </h3>
                <StatusBadge
                  variant={isPaused ? 'warning' : 'accent'}
                  label={`Account ${state.currentIndex} of ${state.totalCount}`}
                  dot
                />
              </div>
              <p className="text-xs text-[#A5B1CE] mt-0.5 truncate">
                Stage:{' '}
                <strong className="text-[#F3F6FF] font-mono">
                  {state.currentStep || 'Initializing Playwright context...'}
                </strong>
              </p>
            </div>
          </div>

          {/* Live Counters + Control Buttons */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-between lg:justify-end">
            <div className="flex items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-[#0A1020] border border-[#1E2C4F] text-[#12D99B] flex items-center gap-1.5 font-mono">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{completedCount} Done</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#0A1020] border border-[#1E2C4F] text-[#FFB52E] flex items-center gap-1.5 font-mono">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{manualCount} Manual</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#0A1020] border border-[#1E2C4F] text-[#F04472] flex items-center gap-1.5 font-mono">
                <XCircle className="w-3.5 h-3.5" />
                <span>{failedCount} Failed</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              {isPaused ? (
                <button
                  type="button"
                  onClick={onResume}
                  className="px-3.5 py-1.5 rounded-xl aegis-btn-primary text-xs font-semibold flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Resume</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onPause}
                  className="px-3.5 py-1.5 rounded-xl aegis-btn-secondary text-xs font-medium flex items-center gap-1.5"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowStopConfirm(true)}
                className="px-3.5 py-1.5 rounded-xl aegis-btn-danger text-xs font-semibold flex items-center gap-1.5"
              >
                <Octagon className="w-3.5 h-3.5" />
                <span>Emergency Stop</span>
              </button>

              <button
                type="button"
                onClick={() => setExpandedLogs(!expandedLogs)}
                className="p-1.5 rounded-xl aegis-btn-secondary text-[#A5B1CE]"
                title={expandedLogs ? 'Collapse Terminal' : 'Expand Terminal'}
              >
                {expandedLogs ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronUp className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#A5B1CE]">Sequential Execution Progress</span>
            <span className="font-mono font-bold text-[#18D5EE]">{percent}%</span>
          </div>
          <div className="h-1.5 bg-[#060A15] rounded-full overflow-hidden border border-[#1E2C4F]">
            <div
              className="h-full bg-gradient-to-r from-[#258BFF] via-[#18D5EE] to-[#12D99B] transition-all duration-500 ease-out"
              style={{ width: `${Math.max(percent, 4)}%` }}
            />
          </div>
        </div>

        {/* Live Telemetry Terminal */}
        {expandedLogs && state.liveLogs && state.liveLogs.length > 0 && (
          <div className="bg-[#060A15] border border-[#1E2C4F] rounded-xl p-3 max-h-28 overflow-y-auto font-mono text-[11px] space-y-1">
            {state.liveLogs.slice(0, 6).map((line, idx) => (
              <div key={idx} className="flex items-center gap-2 truncate">
                <Terminal className="w-3 h-3 text-[#6E7FA3] shrink-0" />
                <span className={`truncate ${classifyLogLine(line)}`}>{line}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Emergency Stop Confirmation Modal */}
      {showStopConfirm && (
        <ConfirmationModal
          title="Confirm Emergency Stop"
          subtitle="Halt Playwright browser automation immediately"
          description="Emergency Stop will immediately terminate active browser tasks, close automation windows cleanly, record audit logs, and preserve all accounts already updated without vault corruption."
          confirmLabel="Stop Immediately"
          variant="danger"
          onConfirm={() => {
            setShowStopConfirm(false);
            onEmergencyStop();
          }}
          onCancel={() => setShowStopConfirm(false)}
        />
      )}
    </div>
  );
};
