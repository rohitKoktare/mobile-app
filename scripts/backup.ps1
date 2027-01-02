# Copies the live database to a file on this laptop. The free Supabase plan keeps no backups, so run this
# every week (or every day) and keep the files somewhere safe, such as Google Drive. Never put them in git.
#
# Once: in the Supabase dashboard, click Connect, copy the "Session pooler" connection string, put your
# database password in it, then run in PowerShell:
#   [Environment]::SetEnvironmentVariable('JAI_GANESH_DB_URL', '<that string>', 'User')
# Then, with Docker Desktop running:  powershell -File scripts\backup.ps1
#
# Bill photos are files, not database rows, so they are not in this copy.
$ErrorActionPreference = 'Stop'
$url = $env:JAI_GANESH_DB_URL
if (-not $url) { $url = [Environment]::GetEnvironmentVariable('JAI_GANESH_DB_URL', 'User') }
if (-not $url) { throw 'Set JAI_GANESH_DB_URL first (see the top of this file).' }

$folder = Join-Path $PSScriptRoot '..\backups'
New-Item -ItemType Directory -Force $folder | Out-Null
$file = Join-Path $folder ("jai-ganesh-{0:yyyy-MM-dd-HHmm}.dump" -f (Get-Date))

# pg_dump runs inside Docker, so nothing else needs installing. Its output goes straight into the file.
$dump = Start-Process docker -ArgumentList @('run', '--rm', 'postgres:17', 'pg_dump', '--format=custom',
  '--schema=public', '--schema=auth', '--schema=storage', $url) -NoNewWindow -Wait -PassThru `
  -RedirectStandardOutput $file -RedirectStandardError "$file.log"
if ($dump.ExitCode -ne 0) { Get-Content "$file.log"; Remove-Item $file; throw 'Backup failed.' }
Remove-Item "$file.log"
$size = [math]::Round((Get-Item $file).Length / 1MB, 2)
Write-Host "Saved $file ($size MB)"
