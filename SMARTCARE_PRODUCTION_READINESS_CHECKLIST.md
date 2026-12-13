# SmartCare Production Readiness Checklist

## Security

- [ ] No exposed credentials.
- [ ] Database credentials rotated.
- [ ] JWT secrets rotated.
- [x] Major vulnerable dependencies approved and upgraded.
- [x] Backend full npm audit reports zero findings.
- [x] Frontend full npm audit reports zero findings.
- [x] Admin full npm audit reports zero findings.
- [ ] Private document storage verified.
- [ ] Webhooks signature-verified.
- [ ] CORS verified.
- [ ] Rate limits verified.
- [ ] Audit logging verified.

## Database

- [ ] Isolated test database.
- [ ] Replica-set transaction tests.
- [ ] Index migration.
- [ ] Concurrency booking tests.
- [ ] Backup.
- [ ] Restore drill.

## Integrations

- [ ] SMTP.
- [ ] SMS.
- [ ] Push/WhatsApp if approved.
- [ ] Payment sandbox.
- [ ] Refund and reconciliation.
- [ ] Private storage.
- [ ] Maps/geocoding.
- [ ] Video provider.

## Compliance

- [ ] Privacy policy reviewed.
- [ ] Terms reviewed.
- [ ] Consent and retention reviewed.
- [ ] Professional verification reviewed.
- [ ] Pharmacy/laboratory licensing reviewed.
- [ ] Prescription scope reviewed.

## Launch

- [x] Preview branch pushed.
- [x] Existing Vercel deployments reported successful commit checks.
- [ ] E2E tests.
- [ ] Monitoring.
- [ ] Error alerting.
- [ ] Support process.
- [ ] Incident recovery plan.
