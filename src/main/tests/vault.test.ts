import assert from 'assert';
import { CryptoVault } from '../security/cryptoVault';
import { PasswordHistoryManager } from '../security/passwordHistory';
import { calculatePasswordStrength, generateRandomPassword } from '../../renderer/utils/passwordUtils';
import { PluginRegistry } from '../automation/plugins';
import { EmergencyStopController } from '../automation/EmergencyStop';

function runTests() {
  console.log('=== RUNNING AUTOMATED UNIT TESTS ===\n');

  // Test 1: AES-256-GCM Encryption & Key Derivation
  console.log('[Test 1] Testing AES-256-GCM Crypto Vault...');
  const vault = new CryptoVault();
  const masterPass = 'TestVector_Master_01!';
  const { saltHex, authHashHex } = vault.setupMasterPassword(masterPass);

  assert.strictEqual(vault.getUnlocked(), true, 'Vault should be unlocked after setup');

  const secretText = 'TestVector_AccountSecret_01!';
  const cipherText = vault.encrypt(secretText);
  assert.notStrictEqual(cipherText, secretText, 'Ciphertext must not match plain text');

  const decrypted = vault.decrypt(cipherText);
  assert.strictEqual(decrypted, secretText, 'Decrypted text must match original secret');

  // Test Wrong Master Password
  const vault2 = new CryptoVault();
  const unlockedWrong = vault2.unlock('WrongPassword', saltHex, authHashHex);
  assert.strictEqual(unlockedWrong, false, 'Unlock must fail for wrong master password');

  console.log('✅ Crypto Vault AES-256-GCM tests passed.\n');

  // Test 2: Password History Tracking & Reuse Detection
  console.log('[Test 2] Testing Password History Manager...');
  const historyMgr = new PasswordHistoryManager(vault);
  const oldPass = 'TestVector_OldSecret_01!';
  const encryptedOld = vault.encrypt(oldPass);

  const historyEntries = [
    { id: 'h1', accountId: 'acc-1', encryptedPassword: encryptedOld, changedAt: new Date().toISOString() }
  ];

  const isReused = historyMgr.isPasswordReused('TestVector_OldSecret_01!', historyEntries);
  assert.strictEqual(isReused, true, 'Should detect reused password');

  const isNewReused = historyMgr.isPasswordReused('TestVector_NewSecret_02!', historyEntries);
  assert.strictEqual(isNewReused, false, 'Should not detect reuse for new password');

  console.log('✅ Password History tests passed.\n');

  // Test 3: Password Strength & Generator Math
  console.log('[Test 3] Testing Password Generator & Strength Scoring...');
  const weakStrength = calculatePasswordStrength('12345');
  assert.strictEqual(weakStrength.label, 'Very Weak', 'Short password should be marked Very Weak');

  const strongPass = generateRandomPassword(24, true, true, true, true);
  assert.strictEqual(strongPass.length, 24, 'Generated password length must be 24');
  const strongStrength = calculatePasswordStrength(strongPass);
  assert(strongStrength.score > 70, '24-char complex password should have high strength score');

  console.log('✅ Password Generator & Strength tests passed.\n');

  // Test 4: Plugin Registry & Fallback
  console.log('[Test 4] Testing Plugin Registry Resolution...');
  const registry = new PluginRegistry();
  const githubPlugin = registry.getPlugin('github');
  assert.strictEqual(githubPlugin.service, 'github', 'Should resolve GitHub plugin');

  const genericPlugin = registry.getPlugin('generic');
  assert.strictEqual(genericPlugin.service, 'generic', 'Should fall back to GenericWebPlugin');

  console.log('✅ Plugin Registry tests passed.\n');

  // Test 5: Emergency Stop Controller
  console.log('[Test 5] Testing Emergency Stop Signals...');
  const emergencyStop = new EmergencyStopController();
  assert.strictEqual(emergencyStop.isEmergencyStopRequested(), false);

  emergencyStop.triggerEmergencyStop();
  assert.strictEqual(emergencyStop.isEmergencyStopRequested(), true, 'Emergency stop should be active after trigger');

  emergencyStop.reset();
  assert.strictEqual(emergencyStop.isEmergencyStopRequested(), false, 'Reset should clear emergency stop state');

  console.log('✅ Emergency Stop Controller tests passed.\n');

  console.log('==============================================');
  console.log('ALL UNIT TESTS PASSED SUCCESSFULLY! ✅');
  console.log('==============================================\n');
}

runTests();
