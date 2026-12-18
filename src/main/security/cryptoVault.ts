import crypto from 'crypto';

export class CryptoVault {
  private masterKey: Buffer | null = null;
  private isUnlocked: boolean = false;

  constructor() {
    this.masterKey = null;
    this.isUnlocked = false;
  }

  /**
   * Derive a 256-bit key from a master password and salt using PBKDF2-HMAC-SHA256
   */
  public deriveKey(masterPassword: string, salt: Buffer): Buffer {
    return crypto.pbkdf2Sync(masterPassword, salt, 100000, 32, 'sha256');
  }

  /**
   * Unlock vault with master password using constant-time hash comparison
   */
  public unlock(masterPassword: string, saltHex: string, expectedAuthHashHex: string): boolean {
    if (!masterPassword || !saltHex || !expectedAuthHashHex) {
      return false;
    }

    try {
      const salt = Buffer.from(saltHex, 'hex');
      const derivedKey = this.deriveKey(masterPassword, salt);
      const authHashHex = crypto.createHash('sha256').update(derivedKey).digest('hex');

      const actual = Buffer.from(authHashHex, 'hex');
      const expected = Buffer.from(expectedAuthHashHex, 'hex');

      if (actual.length === expected.length && crypto.timingSafeEqual(actual, expected)) {
        this.masterKey = derivedKey;
        this.isUnlocked = true;
        return true;
      }

      derivedKey.fill(0);
      return false;
    } catch {
      return false;
    }
  }

  /**
   * Setup a new master password and return salt & authHash
   */
  public setupMasterPassword(masterPassword: string): { saltHex: string; authHashHex: string } {
    const salt = crypto.randomBytes(16);
    const derivedKey = this.deriveKey(masterPassword, salt);
    const authHashHex = crypto.createHash('sha256').update(derivedKey).digest('hex');

    this.masterKey = derivedKey;
    this.isUnlocked = true;

    return {
      saltHex: salt.toString('hex'),
      authHashHex
    };
  }

  /**
   * Check if vault is currently unlocked
   */
  public getUnlocked(): boolean {
    return this.isUnlocked && this.masterKey !== null;
  }

  /**
   * Lock vault and zeroize key in memory
   */
  public lock(): void {
    if (this.masterKey) {
      this.masterKey.fill(0); // Zeroize secrets from memory
      this.masterKey = null;
    }
    this.isUnlocked = false;
  }

  /**
   * Encrypt a plaintext string using AES-256-GCM
   */
  public encrypt(plainText: string): string {
    if (!this.isUnlocked || !this.masterKey) {
      throw new Error('Vault is locked. Cannot encrypt.');
    }

    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.masterKey, iv);

    let encrypted = cipher.update(plainText, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag().toString('hex');

    // Output format: iv:authTag:encrypted
    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
  }

  /**
   * Decrypt an encrypted string using AES-256-GCM
   */
  public decrypt(cipherTextWithMetadata: string): string {
    if (!this.isUnlocked || !this.masterKey) {
      throw new Error('Vault is locked. Cannot decrypt.');
    }

    const parts = cipherTextWithMetadata.split(':');
    if (parts.length !== 3) {
      throw new Error('Invalid cipher text format.');
    }

    const iv = Buffer.from(parts[0], 'hex');
    const authTag = Buffer.from(parts[1], 'hex');
    const encryptedText = parts[2];

    const decipher = crypto.createDecipheriv('aes-256-gcm', this.masterKey, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }

  /**
   * Generate SHA-256 hash for password history comparisons without storing plaintext
   */
  public hashPassword(password: string): string {
    return crypto.createHash('sha256').update(password).digest('hex');
  }
}

export const vaultCrypto = new CryptoVault();
