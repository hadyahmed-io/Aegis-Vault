const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { ensureElectronBinary } = require('./ensure-electron');

async function main() {
  await ensureElectronBinary();

  const rootDir = path.resolve(__dirname, '..');
  const mainEntry = path.join(rootDir, 'dist-electron', 'main', 'index.js');
  const rendererEntry = path.join(rootDir, 'dist', 'index.html');

  if (!fs.existsSync(mainEntry) || !fs.existsSync(rendererEntry)) {
    console.log('[Aegis Vault] Production bundle not found. Building now...');
    execSync('npm run build', { cwd: rootDir, stdio: 'inherit' });
  }
}

main().catch((err) => {
  console.error('[Aegis Vault] Pre-start bootstrap failed:', err);
  process.exit(1);
});
