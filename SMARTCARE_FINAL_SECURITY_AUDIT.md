# SmartCare Final Security Audit

## Passing Controls

- bcrypt password hashing.
- JWT role claims and expiry for patient/doctor/admin flows.
- Patient and doctor role middleware.
- Admin email/role middleware.
- Approval/active filters for public providers.
- Appointment ownership checks.
- Signed/private document access design.
- OTP hash, expiry, attempt limit and single-use fields.
- Support-ticket and notification ownership checks.
- Secure secret placeholders and `.env` exclusion.
- Login/auth throttling.
- CORS origin allowlisting.
- Security response headers.

## Remaining Risks

| Risk | Severity | Status |
|---|---|---|
| MongoDB/driver advisory | Critical | Major upgrade pending |
| bcrypt 5 advisory chain | Critical/high | Bcrypt 6 approval pending |
| Nodemailer 9 advisories | High | Nodemailer 10 approval pending |
| Multer 1 line | High | Multer 2 approval pending |
| React Router 6 advisories | High/moderate | React Router 7 approval pending |
| Raw controller error logging | Medium | Some paths still log server errors |
| Live payment verification | High | External integration pending |
| Live private storage | High | Storage credentials pending |

## Disabled by Default

- P2/P3 expansion APIs unless `ENABLE_EXPANSION_FEATURES=true`.
- Billing APIs unless `ENABLE_PAYMENTS=true`.
- Digital prescriptions remain drafts.
- Pharmacies and laboratories require approval and explicit activation.

## Required Before Production

- Rotate all exposed credentials.
- Upgrade remaining dependency majors.
- Run no-real-patient end-to-end tests.
- Validate file signatures and private signed URLs.
- Run MongoDB transaction/concurrency tests.
- Run payment webhook and idempotency tests.
- Apply a reviewed privacy and consent policy.
