import { CryptoVault, vaultCrypto } from './cryptoVault';
import { PasswordHistoryEntry } from '../../renderer/types';

export class PasswordHistoryManager {
  constructor(private crypto: CryptoVault = vaultCrypto) {}

  /**
   * Check if a candidate password matches any password in the account's recent history
   */
  public isPasswordReused(
    candidatePassword: string,
    historyEntries: PasswordHistoryEntry[]
  ): boolean {
    if (!historyEntries || historyEntries.length === 0) return false;

    const candidateHash = this.crypto.hashPassword(candidatePassword);

    for (const entry of historyEntries) {
      try {
        const decryptedPassword = this.crypto.decrypt(entry.encryptedPassword);
        if (decryptedPassword === candidatePassword) {
          return true;
        }
      } catch {
        const entryHash = this.crypto.hashPassword(entry.encryptedPassword);
        if (entryHash === candidateHash) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Trim history entries list to maximum limit (e.g., last 5)
   */
  public trimHistory(entries: PasswordHistoryEntry[], limit: number = 5): PasswordHistoryEntry[] {
    if (entries.length <= limit) return entries;

    const sorted = [...entries].sort(
      (a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime()
    );

    return sorted.slice(0, limit);
  }
}

export const passwordHistoryManager = new PasswordHistoryManager();
