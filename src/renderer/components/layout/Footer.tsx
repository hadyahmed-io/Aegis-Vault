import React from 'react';
import { ShieldCheck, Cpu, Globe2 } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="h-10 w-full border-t border-[#1A2644] bg-[#060A15] px-6 flex items-center justify-between text-xs text-[#6E7FA3] shrink-0 select-none">
      {/* Left branding */}
      <div className="flex items-center gap-2.5">
        <div className="w-5 h-5 rounded-md bg-[#1764F5]/15 border border-[#1764F5]/35 flex items-center justify-center text-[#258BFF]">
          <ShieldCheck className="w-3.5 h-3.5" />
        </div>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[#F3F6FF]">Aegis Vault</span>
          <span className="text-[11px] font-mono text-[#A5B1CE]">v1.0.0</span>
          <span className="hidden sm:inline text-[#1E2C4F]">•</span>
          <span className="hidden sm:inline text-[11px] text-[#6E7FA3]">
            Zero-Knowledge Local Enclave &amp; Automated Rotation Engine
          </span>
        </div>
      </div>

      {/* Right Security Badges */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#11182C] border border-[#1E2C4F] text-[10px] font-medium text-[#A5B1CE]">
          <ShieldCheck className="w-3 h-3 text-[#12D99B]" />
          <span>AES-256-GCM</span>
        </div>

        <div className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#11182C] border border-[#1E2C4F] text-[10px] font-medium text-[#A5B1CE]">
          <Cpu className="w-3 h-3 text-[#258BFF]" />
          <span>Playwright Chromium</span>
        </div>

        <div className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#11182C] border border-[#1E2C4F] text-[10px] font-medium text-[#18D5EE]">
          <Globe2 className="w-3 h-3 text-[#18D5EE]" />
          <span>35+ Supported Platforms</span>
        </div>
      </div>
    </footer>
  );
};
