param(
    [Parameter(Mandatory=$true)]
    [string]$BackupDirectory
)

$uri = $env:MONGODB_URI
if (-not $uri) {
    Write-Error "MONGODB_URI is required."
    exit 1
}

if (-not (Test-Path -LiteralPath $BackupDirectory)) {
    Write-Error "The backup directory does not exist."
    exit 1
}

if (-not (Get-Command mongorestore -ErrorAction SilentlyContinue)) {
    Write-Error "MongoDB Database Tools ('mongorestore') are not installed."
    exit 1
}

$confirm = Read-Host "Restore into MONGODB_URI database? Type RESTORE to continue"
if ($confirm -ne "RESTORE") {
    Write-Host "Restore cancelled."
    exit 0
}

& mongorestore --uri="$uri" --drop "$BackupDirectory"
if ($LASTEXITCODE -ne 0) {
    Write-Error "MongoDB restore failed."
    exit $LASTEXITCODE
}
Write-Host "Restore completed."
