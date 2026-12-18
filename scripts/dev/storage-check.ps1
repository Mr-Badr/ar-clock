<#
.SYNOPSIS
  Read-only disk/storage check for local Miqatona development (Windows + WSL2 + Docker Desktop).

.DESCRIPTION
  Reports free space on fixed drives, the size of every WSL/Docker virtual disk (they only grow
  on the Windows side), and Docker image / build-cache / container / volume usage when the Docker
  engine answers within a timeout. Prints a status and suggested SAFE next steps.

  It NEVER deletes, prunes, moves or compacts anything.

  Exit codes (use -RequireGB before a storage-heavy task such as `docker build`):
    0 = OK, 1 = WARNING, 2 = CRITICAL, 3 = STOP (do not start storage-heavy work)

.EXAMPLE
  powershell -NoProfile -ExecutionPolicy Bypass -File scripts/dev/storage-check.ps1
.EXAMPLE
  # Gate a Docker build that needs ~15 GB of headroom:
  powershell -NoProfile -ExecutionPolicy Bypass -File scripts/dev/storage-check.ps1 -RequireGB 15
  if ($LASTEXITCODE -ge 3) { throw 'Not enough disk space: clean up first' }
#>
[CmdletBinding()]
param(
  [string]$Drive = 'C',          # system drive that hosts the virtual disks by default
  [double]$WarnGB = 30,
  [double]$CriticalGB = 15,
  [double]$StopGB = 5,
  [double]$RequireGB = 0,        # extra headroom the next task needs; below it => STOP
  [int]$DockerTimeoutSec = 20,
  [string]$LogPath = $env:MIQ_STORAGE_LOG,  # optional CSV history, e.g. D:\MiqatonaDev\storage-history.csv
  [switch]$Json
)

$ErrorActionPreference = 'SilentlyContinue'
function GB([double]$bytes) { [math]::Round($bytes / 1GB, 2) }

# --- drives ------------------------------------------------------------------------------------
$drives = Get-PSDrive -PSProvider FileSystem | Where-Object { $_.Used -ne $null -and ($_.Used + $_.Free) -gt 0 } |
  ForEach-Object { [pscustomobject]@{ Drive = $_.Name; FreeGB = GB $_.Free; UsedGB = GB $_.Used; SizeGB = GB ($_.Used + $_.Free) } }
$target = $drives | Where-Object Drive -eq $Drive
$freeGB = if ($target) { $target.FreeGB } else { -1 }

# --- virtual disks (WSL distros from the registry + Docker Desktop data disk) -----------------
$vdisks = @()
Get-ChildItem 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Lxss' | ForEach-Object {
  $p = Get-ItemProperty $_.PSPath
  $base = ($p.BasePath -replace '^\\\\\?\\', '')
  Get-ChildItem $base -Filter *.vhdx -Force | ForEach-Object {
    $vdisks += [pscustomobject]@{ Owner = "WSL:$($p.DistributionName)"; Path = $_.FullName; SizeGB = GB $_.Length }
  }
}
$dockerDisk = Join-Path $env:LOCALAPPDATA 'Docker\wsl\disk\docker_data.vhdx'
if ((Test-Path $dockerDisk) -and -not ($vdisks.Path -contains $dockerDisk)) {
  $vdisks += [pscustomobject]@{ Owner = 'Docker:data'; Path = $dockerDisk; SizeGB = GB (Get-Item $dockerDisk -Force).Length }
}

# --- docker (bounded by a timeout so a wedged engine cannot hang the check) -------------------
$docker = [pscustomobject]@{ Reachable = $false; Note = ''; Types = @(); StoppedContainers = $null; DanglingImages = $null }
if (Get-Command docker -ErrorAction SilentlyContinue) {
  $job = Start-Job { docker system df --format '{{json .}}' 2>$null; '---'; (docker ps -a -q --filter status=exited 2>$null | Measure-Object).Count; (docker images -q --filter dangling=true 2>$null | Measure-Object).Count }
  if (Wait-Job $job -Timeout $DockerTimeoutSec) {
    $out = @(Receive-Job $job)
    $sep = [array]::IndexOf($out, '---')
    if ($sep -gt 0) {
      $docker.Reachable = $true
      $docker.Types = $out[0..($sep - 1)] | ForEach-Object { $_ | ConvertFrom-Json } |
        ForEach-Object { [pscustomobject]@{ Type = $_.Type; Total = $_.TotalCount; Active = $_.Active; Size = $_.Size; Reclaimable = $_.Reclaimable } }
      $docker.StoppedContainers = [int]$out[$sep + 1]
      $docker.DanglingImages = [int]$out[$sep + 2]
    } else { $docker.Note = 'engine answered without data (is Docker Desktop running?)' }
  } else { $docker.Note = "no answer within ${DockerTimeoutSec}s (engine stopped or wedged; a full disk can cause this)" }
  Remove-Job $job -Force
} else { $docker.Note = 'docker CLI not installed' }

# --- status ------------------------------------------------------------------------------------
$status = 'OK'; $code = 0
if ($freeGB -ge 0) {
  if ($freeGB -lt $WarnGB) { $status = 'WARNING'; $code = 1 }
  if ($freeGB -lt $CriticalGB) { $status = 'CRITICAL'; $code = 2 }
  if ($freeGB -lt $StopGB -or ($RequireGB -gt 0 -and $freeGB -lt ($RequireGB + $StopGB))) { $status = 'STOP'; $code = 3 }
}

$advice = @()
if ($code -ge 1) {
  $advice += 'Remove only resources you created and can rebuild; never volumes or project data.'
  $advice += 'Docker: docker image ls  ->  docker rmi <exact-tag> for finished experiment images.'
  $advice += 'Docker: docker builder prune --filter unused-for=24h   (keeps recently used cache; no images/volumes).'
  $advice += 'WSL/Docker disks only grow: after deleting inside them, compact (admin: wsl --shutdown; Optimize-VHD -Path <vhdx> -Mode Full) or move them to a larger drive.'
}
if ($code -ge 3) { $advice = @("Do NOT start builds, image exports or large copies until $Drive`: has more than $([math]::Max($StopGB, $RequireGB + $StopGB)) GB free.") + $advice }

$report = [pscustomobject]@{
  Time = (Get-Date).ToString('s'); Status = $status; ExitCode = $code; Drive = $Drive; FreeGB = $freeGB
  Thresholds = "warn<$WarnGB critical<$CriticalGB stop<$StopGB require=$RequireGB"
  Drives = $drives; VirtualDisks = $vdisks; Docker = $docker; Advice = $advice
}

if ($LogPath) {
  $vtotal = ($vdisks | Measure-Object SizeGB -Sum).Sum
  $bc = ($docker.Types | Where-Object Type -eq 'Build Cache').Size
  $img = ($docker.Types | Where-Object Type -eq 'Images').Size
  if (-not (Test-Path $LogPath)) { 'time,status,drive,freeGB,virtualDisksGB,dockerImages,dockerBuildCache' | Out-File -Encoding ascii $LogPath }
  "$($report.Time),$status,$Drive,$freeGB,$vtotal,$img,$bc" | Out-File -Append -Encoding ascii $LogPath
}

if ($Json) { $report | ConvertTo-Json -Depth 5; exit $code }

Write-Host ("[{0}] {1}: {2} GB free  ({3})" -f $status, "$Drive`:", $freeGB, $report.Thresholds)
Write-Host "`nDrives:"; $drives | Format-Table -AutoSize | Out-String | Write-Host
Write-Host 'Virtual disks (grow-only files on Windows):'; $vdisks | Format-Table Owner, SizeGB, Path -AutoSize | Out-String | Write-Host
if ($docker.Reachable) {
  Write-Host 'Docker:'; $docker.Types | Format-Table -AutoSize | Out-String | Write-Host
  Write-Host ("Stopped containers: {0}   Dangling images: {1}" -f $docker.StoppedContainers, $docker.DanglingImages)
} else { Write-Host "Docker: $($docker.Note)" }
if ($advice.Count) { Write-Host "`nSuggested next steps (nothing is done automatically):"; $advice | ForEach-Object { Write-Host "  - $_" } }
exit $code
