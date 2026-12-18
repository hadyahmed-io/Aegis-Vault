import React, { useState } from 'react';
import { Shield, Minus, Square, X, Copy } from 'lucide-react';
import { api } from '../../utils/ipcClient';

interface TitleBarProps {
  currentTabLabel?: string;
}

export const TitleBar: React.FC<TitleBarProps> = ({ currentTabLabel }) => {
  const [isMaximized, setIsMaximized] = useState(false);

  const handleMinimize = () => {
    api.minimizeWindow?.();
  };

  const handleMaximize = () => {
    setIsMaximized(!isMaximized);
    api.maximizeWindow?.();
  };

  const handleClose = () => {
    api.closeWindow?.();
  };

  return (
    <div
      className="h-8 bg-[#060A15] border-b border-[#1A2644] flex items-center justify-between px-3 z-50 select-none text-xs shrink-0"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      {/* Left: Shield logo and application name */}
      <div className="flex items-center gap-2.5">
        <div className="w-5 h-5 rounded-md bg-[#258BFF]/15 border border-[#258BFF]/35 flex items-center justify-center shadow-[0_0_10px_rgba(37,139,255,0.25)]">
          <Shield className="w-3 h-3 text-[#258BFF] fill-[#258BFF]/25" />
        </div>
        <span className="font-bold text-[11px] tracking-wide text-[#F3F6FF]">
          Aegis Vault
        </span>
        <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-[#11182C] border border-[#1E2C4F] text-[9px] font-mono font-semibold text-[#18D5EE] tracking-widest">
          ZERO-KNOWLEDGE
        </span>
      </div>

      {/* Center: Subtle Active Section Indicator */}
      {currentTabLabel && (
        <div className="hidden md:flex items-center gap-1.5 text-[11px] text-[#6E7FA3] font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-[#12D99B]" />
          <span>{currentTabLabel}</span>
        </div>
      )}

      {/* Right: Window Controls */}
      <div
        className="flex items-center h-full"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        <button
          type="button"
          onClick={handleMinimize}
          className="h-full px-3 text-[#A5B1CE] hover:text-[#F3F6FF] hover:bg-[#151D34] transition-colors flex items-center justify-center"
          title="Minimize"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={handleMaximize}
          className="h-full px-3 text-[#A5B1CE] hover:text-[#F3F6FF] hover:bg-[#151D34] transition-colors flex items-center justify-center"
          title={isMaximized ? 'Restore' : 'Maximize'}
        >
          {isMaximized ? (
            <Copy className="w-3 h-3 rotate-180" />
          ) : (
            <Square className="w-3 h-3" />
          )}
        </button>

        <button
          type="button"
          onClick={handleClose}
          className="h-full px-3.5 text-[#A5B1CE] hover:text-white hover:bg-[#F04472] transition-colors flex items-center justify-center"
          title="Close"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
