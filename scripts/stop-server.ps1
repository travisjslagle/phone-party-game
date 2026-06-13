$connections = Get-NetTCPConnection -LocalPort 3001 -State Listen -ErrorAction SilentlyContinue

if (-not $connections) {
  Write-Host "No server is listening on port 3001."
  exit 0
}

$processIds = $connections | Select-Object -ExpandProperty OwningProcess -Unique

foreach ($processId in $processIds) {
  try {
    $process = Get-Process -Id $processId -ErrorAction Stop
    Write-Host "Stopping process $processId ($($process.ProcessName)) on port 3001."
    Stop-Process -Id $processId -Force
  } catch {
    Write-Warning "Could not stop process ${processId}: $($_.Exception.Message)"
  }
}
