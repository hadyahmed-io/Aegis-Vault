$rootDir = $PSScriptRoot
$electronPkg = Join-Path $rootDir "node_modules\electron\package.json"
$electronExe = Join-Path $rootDir "node_modules\electron\dist\electron.exe"
$mainEntry = Join-Path $rootDir "dist-electron\main\index.js"

if (-not (Test-Path $electronPkg)) {
    Write-Host "Installing dependencies first..."
    Push-Location $rootDir
    npm install
    Pop-Location
}

if (-not (Test-Path $electronExe)) {
    Write-Host "Ensuring Electron runtime binary..."
    Push-Location $rootDir
    node scripts\ensure-electron.js
    Pop-Location
}

if (-not (Test-Path $mainEntry)) {
    Write-Host "Building Aegis Vault desktop bundle..."
    Push-Location $rootDir
    npm run build
    Pop-Location
}

$WshShell = New-Object -ComObject WScript.Shell
$desktop = [Environment]::GetFolderPath('Desktop')

$shortcutPath = Join-Path $desktop "Aegis Vault.lnk"
$shortcut = $WshShell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $electronExe
$shortcut.Arguments = "."
$shortcut.WorkingDirectory = $rootDir
$shortcut.Description = "Aegis Vault — Zero-Knowledge Password Manager & Auto Changer"
$shortcut.IconLocation = "$electronExe,0"
$shortcut.Save()

Write-Host "Created shortcut successfully at: $shortcutPath"
