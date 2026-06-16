$ErrorActionPreference = "Stop"

$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$ports = @(3001) + (5173..5180)

function Stop-PortListeners {
  param([int[]]$Ports)

  foreach ($port in $Ports) {
    $connections = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue

    if (-not $connections) {
      Write-Host "No process is listening on port $port."
      continue
    }

    $processIds = $connections | Select-Object -ExpandProperty OwningProcess -Unique

    foreach ($processId in $processIds) {
      try {
        $process = Get-Process -Id $processId -ErrorAction Stop
        Write-Host "Stopping process $processId ($($process.ProcessName)) on port $port."
        Stop-Process -Id $processId -Force
      } catch {
        Write-Warning "Could not stop process ${processId}: $($_.Exception.Message)"
      }
    }
  }
}

function Start-NpmScript {
  param(
    [string]$Name,
    [string]$Script
  )

  Write-Host "Starting $Name..."
  Start-Process `
    -FilePath "powershell.exe" `
    -ArgumentList @("-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", "Set-Location -LiteralPath '$projectRoot'; npm.cmd run $Script") `
    -WindowStyle Hidden
}

Write-Host "Stopping active project dev servers..."
Stop-PortListeners -Ports $ports

Write-Host "Building Vite client..."
npm.cmd run build

Start-NpmScript -Name "API server on port 3001" -Script "dev:server"
Start-Sleep -Seconds 1
Start-NpmScript -Name "Vite client on port 5173" -Script "dev:client"

Write-Host ""
Write-Host "Dev servers are starting in the background."
Write-Host "Host:  http://localhost:5173"
Write-Host "API:   http://localhost:3001"
Write-Host "Run 'npm run dev:restart' again to refresh both servers."
