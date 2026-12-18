# Aegis Vault — Zero-Knowledge Security Workstation

Aegis Vault is a native desktop password manager and automated credential-rotation workstation built with **Electron, React, TypeScript, Tailwind CSS, and Playwright**.

---

## Core Architecture & Security Model

- **Zero-Knowledge Local Storage (`AES-256-GCM`)**: Credentials and password rotation histories are encrypted locally using PBKDF2-HMAC-SHA256 (`100,000` rounds, 16-byte random salt) key derivation from your Master Password, with a unique 96-bit IV and 128-bit GCM authentication tag per secret.
- **Memory Zeroization**: The derived 256-bit master key buffer is explicitly zeroized (`fill(0)`) whenever the vault locks or resets. No plaintext secrets are ever written to disk.
- **Sequential Auto Password Changer**:
  - Select any subset of accounts and apply either a unified new password or independent 18-character CSPRNG keys per service.
  - Persistent Chromium contexts isolate sessions per account.
  - Built-in **Emergency Stop** cleanly terminates browser contexts and saves completed updates without corrupting the local database.
- **Human-in-the-Loop Security Challenges**: Automatically pauses when 2FA, mobile approval, or CAPTCHA challenges appear, with auto-watch resumption and one-click manual confirmation.
- **Encrypted Password History & Reuse Prevention**: Configurable retention depth prevents reusing current or historical credentials across rotations.
- **Encrypted `.uvault` Snapshots**: Manual and pre-batch automatic encrypted backups for offline portability and recovery.
- **Modular Platform Plugins**: Dedicated flows for Google, Microsoft, GitHub, Discord, Steam, Epic Games, and other major services alongside a Universal/Generic CSS-selector plugin.

---

## Project Structure

```text
├── src/
│   ├── main/
│   │   ├── automation/          # Playwright Sequential Runner, Emergency Stop & Service Plugins
│   │   ├── db/                  # Encrypted local vault database persistence
│   │   ├── ipc/                 # Electron IPC handlers
│   │   ├── security/            # AES-256-GCM cryptoVault, passwordHistory, backupManager
│   │   ├── tests/               # Core crypto & plugin registry unit tests
│   │   ├── index.ts             # Electron main process window bootstrap
│   │   └── preload.ts           # ContextBridge API
│   └── renderer/
│       ├── components/          # UI views (dashboard, accounts, generator, logs, settings, batch)
│       ├── types/               # Shared service catalog and domain types
│       ├── utils/               # CSPRNG password utilities & IPC client
│       ├── App.tsx              # Application state shell & inactivity auto-lock
│       └── index.css            # Aegis Midnight Precision theme utilities
├── create_shortcut.ps1          # Creates desktop shortcut dynamically from repo directory
├── Start_App.bat                # Windows launcher script
└── test_runner.js               # End-to-end Playwright & AES-256-GCM verification script
```

---

## Getting Started

> **Prerequisite:** [Node.js (LTS)](https://nodejs.org/) v18 or later.

### Quick Start on Windows (Recommended)
```bash
git clone https://github.com/hadyahmed-io/Aegis-Vault.git
cd Aegis-Vault
```
Then double-click **`Start_App.bat`**:
- On the first run, it automatically installs dependencies (`npm install`), installs Playwright Chromium, compiles the desktop bundle (`npm run build`), and launches **Aegis Vault**.
- On every subsequent run, it opens **Aegis Vault** immediately.

### Manual CLI Setup (Windows / macOS / Linux)
```bash
git clone https://github.com/hadyahmed-io/Aegis-Vault.git
cd Aegis-Vault
npm install
npx playwright install chromium
npm run build
npm start
```

### Development Mode
```bash
npm run dev
```

### Run Verification Tests
```bash
node test_runner.js
```
