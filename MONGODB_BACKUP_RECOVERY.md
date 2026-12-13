# MongoDB Backup and Recovery Preparation

## Prerequisites

- MongoDB Atlas cluster is configured.
- MongoDB Database Tools are installed.
- `MONGODB_URI` is set in the protected environment.
- Production writes are paused or a safe maintenance window is used.

## Atlas Backup

1. Enable Cloud Backups or Continuous Cloud Backup in Atlas.
2. Configure a retained snapshot schedule.
3. Enable point-in-time recovery when the Atlas tier supports it.
4. Use a separate backup and recovery region according to operational requirements.
5. Restrict backup access to designated administrators.
6. Test restore procedures in an isolated test cluster.

## Local Safe Backup

Set `MONGODB_URI` in the process environment without printing or committing it:

```powershell
$env:MONGODB_URI = "mongodb+srv://..."
.\scripts\mongodb-backup.ps1 -OutputDirectory ".\backups"
```

The script requires `mongodump` and writes no credentials to output files.

## Restore

Restores can modify or delete existing data. Run only in an approved isolated environment.

```powershell
$env:MONGODB_URI = "mongodb+srv://..."
.\scripts\mongodb-restore.ps1 -BackupDirectory ".\backups\<timestamp>"
```

The script requires entering `RESTORE` and uses `--drop`.

## Recovery Verification

- Restore into a synthetic/test cluster.
- Count core collections.
- Verify provider verification indexes.
- Verify appointment and slot consistency.
- Verify login with synthetic accounts.
- Verify health and API smoke tests.
- Compare restored counts and backup metadata.
- Document recovery time and recovery point objectives.

## Credential Rotation

- Rotate MongoDB database credentials after any exposure.
- Store the URI in deployment secrets, never in source or reports.
- Restrict IP/network access.
- Review service-user permissions.
- Verify old credentials are revoked.
