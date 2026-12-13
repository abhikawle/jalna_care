param(
    [string]$OutputDirectory = ".\backups"
)

$uri = $env:MONGODB_URI
if (-not $uri) {
    Write-Error "MONGODB_URI is required."
    exit 1
}

if (-not (Get-Command mongodump -ErrorAction SilentlyContinue)) {
    Write-Error "MongoDB Database Tools ('mongodump') are not installed."
    exit 1
}

New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$destination = Join-Path $OutputDirectory $timestamp
& mongodump --uri="$uri" --out="$destination"
if ($LASTEXITCODE -ne 0) {
    Write-Error "MongoDB backup failed."
    exit $LASTEXITCODE
}
Write-Host "Backup completed at $destination"
