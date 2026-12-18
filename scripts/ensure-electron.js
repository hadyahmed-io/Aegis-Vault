const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

function getPlatformPath(platform) {
  switch (platform) {
    case 'mas':
    case 'darwin':
      return 'Electron.app/Contents/MacOS/Electron';
    case 'freebsd':
    case 'openbsd':
    case 'linux':
      return 'electron';
    case 'win32':
      return 'electron.exe';
    default:
      throw new Error(`Unsupported Electron platform: ${platform}`);
  }
}

function isElectronReady(electronDir, version, platformPath) {
  try {
    const versionFile = path.join(electronDir, 'dist', 'version');
    const pathFile = path.join(electronDir, 'path.txt');
    const binaryFile = path.join(electronDir, 'dist', platformPath);

    if (!fs.existsSync(binaryFile) || !fs.existsSync(pathFile) || !fs.existsSync(versionFile)) {
      return false;
    }

    const installedVersion = fs.readFileSync(versionFile, 'utf8').trim().replace(/^v/, '');
    const recordedPath = fs.readFileSync(pathFile, 'utf8').trim();
    return installedVersion === version && recordedPath === platformPath;
  } catch {
    return false;
  }
}

function extractArchive(zipPath, distPath) {
  if (fs.existsSync(distPath)) {
    fs.rmSync(distPath, { recursive: true, force: true });
  }
  fs.mkdirSync(distPath, { recursive: true });

  if (process.platform === 'win32') {
    try {
      execFileSync('tar', ['-xf', zipPath, '-C', distPath], { stdio: 'inherit' });
      return;
    } catch {
      execFileSync(
        'powershell',
        [
          '-NoProfile',
          '-ExecutionPolicy',
          'Bypass',
          '-Command',
          `Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${distPath.replace(/'/g, "''")}' -Force`
        ],
        { stdio: 'inherit' }
      );
      return;
    }
  }

  execFileSync('unzip', ['-qo', zipPath, '-d', distPath], { stdio: 'inherit' });
}

async function ensureElectronBinary() {
  if (process.env.ELECTRON_SKIP_BINARY_DOWNLOAD) {
    return;
  }

  const rootDir = path.resolve(__dirname, '..');
  let electronPkgPath;
  try {
    electronPkgPath = require.resolve('electron/package.json', { paths: [rootDir] });
  } catch {
    // electron not installed yet
    return;
  }

  const electronDir = path.dirname(electronPkgPath);
  const { version } = require(electronPkgPath);
  const platform = process.env.npm_config_platform || os.platform();
  const arch = process.env.npm_config_arch || os.arch();
  const platformPath = getPlatformPath(platform);

  if (isElectronReady(electronDir, version, platformPath)) {
    return;
  }

  console.log(`[Aegis Vault] Ensuring Electron v${version} binary (${platform}-${arch})...`);

  const electronGetPath = require.resolve('@electron/get', { paths: [electronDir, rootDir] });
  const { downloadArtifact } = require(electronGetPath);

  const checksumsPath = path.join(electronDir, 'checksums.json');
  const checksums = fs.existsSync(checksumsPath) ? require(checksumsPath) : undefined;

  const zipPath = await downloadArtifact({
    version,
    artifactName: 'electron',
    force: process.env.force_no_cache === 'true',
    cacheRoot: process.env.electron_config_cache,
    checksums,
    platform,
    arch
  });

  const distPath = process.env.ELECTRON_OVERRIDE_DIST_PATH || path.join(electronDir, 'dist');
  extractArchive(zipPath, distPath);

  const srcTypeDef = path.join(distPath, 'electron.d.ts');
  const dstTypeDef = path.join(electronDir, 'electron.d.ts');
  if (fs.existsSync(srcTypeDef)) {
    fs.renameSync(srcTypeDef, dstTypeDef);
  }

  fs.writeFileSync(path.join(electronDir, 'path.txt'), platformPath, 'utf8');

  const finalBinary = path.join(distPath, platformPath);
  if (!fs.existsSync(finalBinary)) {
    throw new Error(`Electron binary still missing after extraction: ${finalBinary}`);
  }

  console.log(`[Aegis Vault] Electron v${version} binary ready.`);
}

if (require.main === module) {
  ensureElectronBinary().catch((err) => {
    console.error('[Aegis Vault] Failed to ensure Electron binary:', err);
    process.exit(1);
  });
}

module.exports = { ensureElectronBinary };
