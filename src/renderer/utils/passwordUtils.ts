export interface StrengthScore {
  score: number; // 0 - 100
  label: 'Very Weak' | 'Weak' | 'Moderate' | 'Strong' | 'Very Strong';
  color: string;
  entropy: number;
}

export function calculatePasswordStrength(password: string): StrengthScore {
  if (!password) {
    return { score: 0, label: 'Very Weak', color: 'bg-[#F04472]', entropy: 0 };
  }

  let charsetSize = 0;
  if (/[a-z]/.test(password)) charsetSize += 26;
  if (/[A-Z]/.test(password)) charsetSize += 26;
  if (/[0-9]/.test(password)) charsetSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) charsetSize += 32;

  const entropy = Math.round(password.length * Math.log2(Math.max(charsetSize, 1)));

  let score = Math.min(100, Math.round((entropy / 80) * 100));

  if (password.length < 8) score = Math.min(score, 30);

  if (score < 30) {
    return { score, label: 'Very Weak', color: 'bg-[#F04472]', entropy };
  } else if (score < 50) {
    return { score, label: 'Weak', color: 'bg-[#FF8A3D]', entropy };
  } else if (score < 70) {
    return { score, label: 'Moderate', color: 'bg-[#FFB52E]', entropy };
  } else if (score < 85) {
    return { score, label: 'Strong', color: 'bg-[#12D99B]', entropy };
  } else {
    return { score, label: 'Very Strong', color: 'bg-[#18D5EE]', entropy };
  }
}

export function estimateCrackTime(entropy: number): string {
  if (entropy <= 0) return 'Instant';
  // Assumes an offline attacker performing 10^10 guesses/sec
  const seconds = Math.pow(2, Math.max(0, entropy - 1)) / 1e10;

  if (seconds < 1) return 'Instant';
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hrs`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;

  const years = seconds / 31536000;
  if (years < 1000) return `${Math.round(years)} yrs`;
  if (years < 1e6) return `${(years / 1000).toFixed(1)}k yrs`;
  if (years < 1e9) return `${(years / 1e6).toFixed(1)}M yrs`;
  if (years < 1e12) return `${(years / 1e9).toFixed(1)}B yrs`;
  return '> 10¹² Years';
}

function getCryptoObj(): Crypto {
  return typeof globalThis !== 'undefined' && globalThis.crypto
    ? globalThis.crypto
    : (window as any).crypto || (window as any).msCrypto;
}

export function generateRandomPassword(
  length: number = 18,
  useUpper: boolean = true,
  useLower: boolean = true,
  useNumbers: boolean = true,
  useSymbols: boolean = true,
  excludeChars: string = ''
): string {
  let upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let lower = 'abcdefghijklmnopqrstuvwxyz';
  let numbers = '0123456789';
  let symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

  if (excludeChars) {
    const exSet = new Set(excludeChars.split(''));
    upper = upper.split('').filter((c) => !exSet.has(c)).join('');
    lower = lower.split('').filter((c) => !exSet.has(c)).join('');
    numbers = numbers.split('').filter((c) => !exSet.has(c)).join('');
    symbols = symbols.split('').filter((c) => !exSet.has(c)).join('');
  }

  let charset = '';
  if (useUpper) charset += upper;
  if (useLower) charset += lower;
  if (useNumbers) charset += numbers;
  if (useSymbols) charset += symbols;

  if (!charset) charset = lower + numbers;
  if (!charset) charset = 'abcdefghijklmnopqrstuvwxyz0123456789';

  let result = '';
  const cryptoObj = getCryptoObj();
  const values = new Uint32Array(length);
  cryptoObj.getRandomValues(values);

  for (let i = 0; i < length; i++) {
    result += charset[values[i] % charset.length];
  }

  return result;
}

export function generateMemorablePassword(
  wordCount: number = 4,
  separator: string = '-'
): string {
  const words = [
    'alpha', 'anchor', 'atlas', 'aurora', 'beacon', 'citadel', 'cobalt', 'cosmic',
    'cipher', 'delta', 'echo', 'ember', 'falcon', 'fortress', 'galaxy', 'horizon',
    'keystone', 'krypton', 'lunar', 'matrix', 'nebula', 'nexus', 'orbit', 'prism',
    'pulse', 'quantum', 'quartz', 'radar', 'sentinel', 'starlight', 'titan', 'vector',
    'vertex', 'vortex', 'zenith', 'zephyr'
  ];

  const cryptoObj = getCryptoObj();
  const values = new Uint32Array(wordCount + 1);
  cryptoObj.getRandomValues(values);

  const selected: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    const w = words[values[i] % words.length];
    selected.push(w.charAt(0).toUpperCase() + w.slice(1));
  }

  const numericSuffix = (values[wordCount] % 90) + 10;
  return `${selected.join(separator)}${separator}${numericSuffix}`;
}
