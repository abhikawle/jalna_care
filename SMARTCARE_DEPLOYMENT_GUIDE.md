# SmartCare Deployment Guide

## Pre-deployment

- Complete database setup.
- Rotate secrets.
- Run migrations/index setup.
- Run tests/builds/lint.
- Configure private storage.
- Configure SMTP/payment/video providers.
- Run backup restore test.

## Frontend

Set `VITE_BACKEND_URL` to the deployed backend origin.

Build:

```powershell
npm --prefix frontend run build
npm --prefix admin run build
```

## Backend

Set backend environment variables through the hosting secret manager.

Start:

```powershell
npm --prefix backend start
```

The backend `/health` endpoint requires database readiness.

## Security

- HTTPS only.
- Restricted CORS origins.
- Least-privilege database user.
- Rotated credentials.
- Private document storage.
- Monitoring and audit logs.
- No debug secrets in logs.

## Rollback

- Restore frontend/backend previous releases.
- Do not restore a database unless an approved backup and compatibility plan exists.
