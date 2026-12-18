import fs from 'fs';
import path from 'path';
import { app } from 'electron';
import { vaultCrypto } from './cryptoVault';

export class BackupManager {
  private getBackupDir(): string {
    const backupDir = path.join(app.getPath('userData'), 'backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    return backupDir;
  }

  /**
   * Export all vault data as an encrypted payload
   */
  public createEncryptedBackup(vaultData: object, customFilePath?: string): string {
    if (!vaultCrypto.getUnlocked()) {
      throw new Error('Cannot export backup while vault is locked.');
    }

    const jsonString = JSON.stringify({
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      data: vaultData
    });

    const encryptedPayload = vaultCrypto.encrypt(jsonString);

    const targetPath = customFilePath || path.join(
      this.getBackupDir(),
      `vault_backup_${new Date().toISOString().replace(/[:.]/g, '-')}.uvault`
    );

    fs.writeFileSync(targetPath, encryptedPayload, 'utf8');
    return targetPath;
  }

  /**
   * Create an automatic backup before starting a batch run
   */
  public createAutoBackup(vaultData: object): string {
    const autoPath = path.join(
      this.getBackupDir(),
      `auto_backup_${new Date().toISOString().replace(/[:.]/g, '-')}.uvault`
    );
    return this.createEncryptedBackup(vaultData, autoPath);
  }

  /**
   * Restore vault data from an encrypted .uvault backup file
   */
  public restoreEncryptedBackup(filePath: string): any {
    if (!vaultCrypto.getUnlocked()) {
      throw new Error('Cannot restore backup while vault is locked.');
    }

    if (!fs.existsSync(filePath)) {
      throw new Error(`Backup file not found at ${filePath}`);
    }

    const encryptedPayload = fs.readFileSync(filePath, 'utf8');
    const decryptedJson = vaultCrypto.decrypt(encryptedPayload);
    
    const parsed = JSON.parse(decryptedJson);
    if (!parsed || !parsed.data) {
      throw new Error('Invalid backup file structure.');
    }

    return parsed.data;
  }
}

export const backupManager = new BackupManager();
