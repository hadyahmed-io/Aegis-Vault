import React, { useState, useEffect } from 'react';
import {
  generateRandomPassword,
  generateMemorablePassword,
  calculatePasswordStrength,
  estimateCrackTime
} from '../../utils/passwordUtils';
import { StatusBadge } from '../ui/primitives';
import {
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
  Sliders,
  KeyRound,
  Hash,
  Clock,
  Trash2
} from 'lucide-react';

export const PasswordGeneratorView: React.FC = () => {
  const [mode, setMode] = useState<'random' | 'memorable'>('random');
  const [length, setLength] = useState(20);
  const [wordCount, setWordCount] = useState(4);
  const [separator, setSeparator] = useState<'-' | '.' | '_'>('-');
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [excludeChars, setExcludeChars] = useState('');
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);
  const [recentGenerated, setRecentGenerated] = useState<string[]>([]);

  const generate = () => {
    const next =
      mode === 'random'
        ? generateRandomPassword(length, useUpper, useLower, useNumbers, useSymbols, excludeChars)
        : generateMemorablePassword(wordCount, separator);
    setPassword(next);
    setRecentGenerated((prev) => [next, ...prev.filter((p) => p !== next)].slice(0, 6));
  };

  useEffect(() => {
    generate();
  }, [mode, length, wordCount, separator, useUpper, useLower, useNumbers, useSymbols, excludeChars]);

  const handleCopy = (target = password) => {
    navigator.clipboard.writeText(target);
    if (target === password) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const strength = calculatePasswordStrength(password);
  const crackTime = estimateCrackTime(strength.entropy);

  const activeSegments =
    strength.score < 30 ? 1 : strength.score < 50 ? 2 : strength.score < 70 ? 3 : strength.score < 85 ? 4 : 5;

  const getStrengthVariant = () => {
    if (strength.score < 30) return 'danger';
    if (strength.score < 70) return 'warning';
    if (strength.score < 85) return 'success';
    return 'accent';
  };

  const renderColorizedPassword = (str: string) => {
    return str.split('').map((ch, idx) => {
      if (/[0-9]/.test(ch)) {
        return (
          <span key={idx} className="text-[#18D5EE]">
            {ch}
          </span>
        );
      }
      if (/[^a-zA-Z0-9]/.test(ch)) {
        return (
          <span key={idx} className="text-[#FFB52E]">
            {ch}
          </span>
        );
      }
      if (/[A-Z]/.test(ch)) {
        return (
          <span key={idx} className="text-[#F3F6FF]">
            {ch}
          </span>
        );
      }
      return (
        <span key={idx} className="text-[#A5B1CE]">
          {ch}
        </span>
      );
    });
  };

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6 overflow-y-auto h-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Primary Synthesizer & Controls */}
        <div className="lg:col-span-8 space-y-5">
          {/* Output Display Card */}
          <div className="aegis-card rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#258BFF]/15 border border-[#258BFF]/30 flex items-center justify-center text-[#258BFF]">
                  <KeyRound className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-[#F3F6FF]">
                  Cryptographic Key Synthesizer
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#0A1020] border border-[#1E2C4F] text-[11px] font-mono text-[#18D5EE]">
                  <Clock className="w-3 h-3" />
                  <span>Crack Time: {crackTime}</span>
                </span>
                <StatusBadge
                  variant={getStrengthVariant()}
                  label={`${strength.label} • ${strength.entropy} bits`}
                  dot
                />
              </div>
            </div>

            {/* Password Output Readout */}
            <div className="bg-[#080D1C] border border-[#1E2C4F] rounded-xl p-5 flex items-center justify-between gap-4 shadow-inner">
              <div className="font-mono text-lg sm:text-xl font-semibold tracking-wider break-all select-all leading-relaxed">
                {renderColorizedPassword(password)}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={generate}
                  className="p-2.5 rounded-xl aegis-btn-secondary text-[#A5B1CE] hover:text-[#F3F6FF]"
                  title="Regenerate Password"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy(password)}
                  className="px-4 py-2.5 rounded-xl aegis-btn-primary text-xs font-semibold flex items-center gap-2"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied' : 'Copy Key'}</span>
                </button>
              </div>
            </div>

            {/* 5-Segment Strength Bar & Character Legend */}
            <div className="space-y-2.5">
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

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6E7FA3]">
                <div className="flex items-center gap-3.5">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#F3F6FF]" /> Uppercase
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#A5B1CE]" /> Lowercase
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#18D5EE]" /> Digits
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#FFB52E]" /> Symbols
                  </span>
                </div>
                <span className="font-mono">Length: {password.length} chars</span>
              </div>
            </div>
          </div>

          {/* Generator Parameters Card */}
          <div className="aegis-card rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1E2C4F]">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#258BFF]" />
                <h3 className="text-xs font-bold text-[#F3F6FF] uppercase tracking-wider">
                  Entropy Configuration
                </h3>
              </div>

              <div className="flex bg-[#0A1020] p-1 rounded-xl border border-[#1E2C4F]">
                <button
                  type="button"
                  onClick={() => setMode('random')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    mode === 'random'
                      ? 'bg-[#192440] text-[#F3F6FF] border border-[#283A66] shadow-sm'
                      : 'text-[#6E7FA3] hover:text-[#A5B1CE] border border-transparent'
                  }`}
                >
                  Random Characters
                </button>
                <button
                  type="button"
                  onClick={() => setMode('memorable')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    mode === 'memorable'
                      ? 'bg-[#192440] text-[#F3F6FF] border border-[#283A66] shadow-sm'
                      : 'text-[#6E7FA3] hover:text-[#A5B1CE] border border-transparent'
                  }`}
                >
                  Memorable Passphrase
                </button>
              </div>
            </div>

            {mode === 'random' ? (
              <div className="space-y-5">
                {/* Length Slider + Presets */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-[#A5B1CE]">Password Length</label>
                    <div className="flex items-center gap-1.5">
                      {[16, 20, 24, 32, 48].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setLength(preset)}
                          className={`px-2.5 py-0.5 rounded-md text-[11px] font-mono border transition-colors ${
                            length === preset
                              ? 'bg-[#258BFF]/15 border-[#258BFF]/45 text-[#60A5FA] font-semibold'
                              : 'bg-[#0A1020] border-[#1E2C4F] text-[#6E7FA3] hover:text-[#F3F6FF]'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                      <span className="ml-1.5 px-2.5 py-0.5 rounded-md bg-[#151D34] border border-[#283A66] font-mono text-xs font-bold text-[#F3F6FF]">
                        {length}
                      </span>
                    </div>
                  </div>

                  <input
                    type="range"
                    min="8"
                    max="64"
                    value={length}
                    onChange={(e) => setLength(parseInt(e.target.value, 10))}
                    className="w-full aegis-range cursor-pointer"
                  />
                </div>

                {/* Character Set Toggles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Uppercase', sample: 'A–Z', checked: useUpper, set: setUseUpper },
                    { label: 'Lowercase', sample: 'a–z', checked: useLower, set: setUseLower },
                    { label: 'Numbers', sample: '0–9', checked: useNumbers, set: setUseNumbers },
                    { label: 'Symbols', sample: '!@#$', checked: useSymbols, set: setUseSymbols }
                  ].map((item) => (
                    <label
                      key={item.label}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between gap-2 ${
                        item.checked
                          ? 'bg-[#151D34] border-[#258BFF]/45 text-[#F3F6FF]'
                          : 'bg-[#0A1020] border-[#1E2C4F] text-[#6E7FA3] hover:border-[#2C4073]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium">{item.label}</span>
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={(e) => item.set(e.target.checked)}
                          className="w-3.5 h-3.5 accent-[#258BFF] rounded"
                        />
                      </div>
                      <span className="font-mono text-[11px] text-[#6E7FA3]">{item.sample}</span>
                    </label>
                  ))}
                </div>

                {/* Exclude Ambiguous Characters */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-medium text-[#A5B1CE]">
                      Exclude Specific Characters
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setExcludeChars(excludeChars === 'O0l1I|' ? '' : 'O0l1I|')
                      }
                      className={`text-[11px] px-2 py-0.5 rounded-md border transition-colors ${
                        excludeChars === 'O0l1I|'
                          ? 'bg-[#18D5EE]/15 border-[#18D5EE]/40 text-[#18D5EE]'
                          : 'bg-[#0A1020] border-[#1E2C4F] text-[#6E7FA3] hover:text-[#F3F6FF]'
                      }`}
                    >
                      {excludeChars === 'O0l1I|'
                        ? 'Excluding Ambiguous (O0l1I|)'
                        : 'Preset: Exclude Ambiguous (O0l1I|)'}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={excludeChars}
                    onChange={(e) => setExcludeChars(e.target.value)}
                    placeholder="e.g. O0l1I|"
                    className="w-full aegis-input rounded-xl px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-[#A5B1CE]">Word Count</label>
                  <div className="flex items-center gap-1.5">
                    {[3, 4, 5, 6].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setWordCount(cnt)}
                        className={`px-3 py-1 rounded-lg text-xs font-mono border transition-colors ${
                          wordCount === cnt
                            ? 'bg-[#258BFF]/15 border-[#258BFF]/45 text-[#60A5FA] font-semibold'
                            : 'bg-[#0A1020] border-[#1E2C4F] text-[#6E7FA3] hover:text-[#F3F6FF]'
                        }`}
                      >
                        {cnt} words
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-[#A5B1CE]">Word Separator</label>
                  <div className="flex items-center gap-1.5">
                    {(['-', '.', '_'] as const).map((sep) => (
                      <button
                        key={sep}
                        type="button"
                        onClick={() => setSeparator(sep)}
                        className={`px-3 py-1 rounded-lg text-xs font-mono border transition-colors ${
                          separator === sep
                            ? 'bg-[#258BFF]/15 border-[#258BFF]/45 text-[#60A5FA] font-semibold'
                            : 'bg-[#0A1020] border-[#1E2C4F] text-[#6E7FA3] hover:text-[#F3F6FF]'
                        }`}
                      >
                        &ldquo;{sep}&rdquo;
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-xs text-[#A5B1CE] leading-relaxed">
                  Memorable passphrases combine high-entropy dictionary words selected via hardware CSPRNG with a cryptographic numeric suffix for fast memorization and strong offline brute-force resistance.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: CSPRNG Security Specs & Session Buffer */}
        <div className="lg:col-span-4 space-y-5">
          <div className="aegis-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#F3F6FF]">
              <ShieldCheck className="w-4 h-4 text-[#12D99B]" />
              <span>CSPRNG Hardware Entropy</span>
            </div>
            <p className="text-xs text-[#A5B1CE] leading-relaxed">
              Keys are synthesized locally via{' '}
              <code className="text-[#18D5EE] font-mono">crypto.getRandomValues</code> with zero network transmission or telemetry.
            </p>
          </div>

          <div className="aegis-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#F3F6FF] flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-[#804DF8]" />
                <span>Session Buffer</span>
              </span>
              {recentGenerated.length > 1 && (
                <button
                  type="button"
                  onClick={() => setRecentGenerated(password ? [password] : [])}
                  className="text-[10px] text-[#6E7FA3] hover:text-[#F04472] inline-flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              {recentGenerated.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-[#0A1020] border border-[#1E2C4F] flex items-center justify-between gap-2"
                >
                  <span className="font-mono text-[11px] text-[#A5B1CE] truncate">{item}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="p-1 rounded-md text-[#6E7FA3] hover:text-[#F3F6FF] shrink-0 transition-colors"
                    title="Copy"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
