$WshShell = New-Object -ComObject WScript.Shell
$desktop = [Environment]::GetFolderPath('Desktop')

$rootDir = $PSScriptRoot
$shortcutPath = Join-Path $desktop "Aegis Vault.lnk"
$shortcut = $WshShell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = Join-Path $rootDir "node_modules\electron\dist\electron.exe"
$shortcut.Arguments = "."
$shortcut.WorkingDirectory = $rootDir
$shortcut.Description = "Aegis Vault — Zero-Knowledge Password Manager & Auto Changer"
$shortcut.IconLocation = (Join-Path $rootDir "node_modules\electron\dist\electron.exe") + ",0"
$shortcut.Save()

Write-Host "Created shortcut successfully at: $shortcutPath"
