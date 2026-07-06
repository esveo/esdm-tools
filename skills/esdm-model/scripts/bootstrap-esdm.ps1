<#
.SYNOPSIS
  Download the ESDM CLI binary for the current Windows machine into a
  project-local directory (default: .\.esdm\bin), WITHOUT touching PATH.

.DESCRIPTION
  Idempotent: if a working binary is already present it just prints its path.
  On success the absolute path to the binary is written to stdout.

  Reference: https://www.esdm.io/getting-started/installing-esdm/

  Configuration (environment variables):
    ESDM_VERSION      Release to install       (default: 0.12.0)
    ESDM_INSTALL_DIR  Where to place the binary (default: .\.esdm\bin)
    ESDM_BASE_URL     Download host            (default: the official S3 bucket)
#>
$ErrorActionPreference = "Stop"

$Version    = if ($env:ESDM_VERSION)  { $env:ESDM_VERSION }  else { "0.12.0" }
$BaseUrl    = if ($env:ESDM_BASE_URL) { $env:ESDM_BASE_URL } else { "https://esdm.s3.fr-par.scw.cloud" }
$InstallDir = if ($env:ESDM_INSTALL_DIR) { $env:ESDM_INSTALL_DIR } else { Join-Path (Get-Location) ".esdm\bin" }

switch ($env:PROCESSOR_ARCHITECTURE) {
  "AMD64" { $Arch = "amd64" }
  "ARM64" { $Arch = "arm64" }
  default { Write-Error "unsupported CPU architecture: $($env:PROCESSOR_ARCHITECTURE)"; exit 1 }
}

$Target = Join-Path $InstallDir "esdm.exe"

# Idempotency: already installed & working?
if (Test-Path $Target) {
  try {
    & $Target version | Out-Null
    Write-Host "esdm already present at $Target"
    Write-Output $Target
    exit 0
  } catch { }
}

$binary = "esdm-windows-$Arch.exe"
$url    = "$BaseUrl/$Version/$binary"

Write-Host "Installing ESDM $Version for windows/$Arch"
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
Write-Host "Downloading $url"
Invoke-WebRequest -Uri $url -OutFile $Target

# Post-download step (https://www.esdm.io/getting-started/installing-esdm/#post-download-steps):
# a downloaded file may carry the "mark of the web" that triggers SmartScreen.
# Clear it so the binary runs without a warning.
try { Unblock-File -Path $Target } catch { }

& $Target version | Out-Null
Write-Host "Installed esdm to $Target"
Write-Output $Target
