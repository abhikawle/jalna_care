# SmartCare Database Setup Guide

## 1. Create an isolated database

Create a separate MongoDB database for development/testing. Do not reuse production patient data.

Example URI shape:

```text
mongodb+srv://<database-user>:<url-encoded-password>@<cluster-host>/smartcare_test?retryWrites=true&w=majority
```

## 2. Configure environment

Set one of:

- `MONGODB_URI`
- `MONGO_URI` as a legacy alias

Never commit credentials.

## 3. Network access

- Add only approved application IP addresses.
- Prefer a managed/private network for production.
- Create a dedicated least-privilege database user.

## 4. Create indexes

After approval, run:

```powershell
Set-Location backend
npm run db:indexes
```

This requires real database credentials and must not run against production before review.

## 5. Migration/backfill

Apply only approved steps:

1. Normalize legacy verification statuses.
2. Set `active` consistently.
3. Normalize legacy appointment dates.
4. Build provider 2dsphere indexes.
5. Add support/notification indexes.
6. Verify record counts and references.

## 6. Backup

Use Atlas continuous/scheduled backups and the prepared scripts only after credentials are configured.
