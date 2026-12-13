# SmartCare Final Dependency Security Report

**Date:** 2026-12-13
**Status:** Remediation complete for all safely remediable production and development dependency findings.

## Final Audit Results

| Project | Production findings | Full dependency findings |
|---|---:|---:|
| Backend | 0 | 0 |
| Patient frontend | 0 | 0 |
| Admin frontend | 0 | 0 |

The backend baseline of 8 findings was reduced to zero. The frontend baseline of 2 findings was reduced to zero. The admin baseline of 2 findings was reduced to zero.

## Backend Major and Security Upgrades

| Package | Before | After | Security result | Compatibility evidence |
|---|---|---|---|---|
| bcrypt | ^5.1.1 | ^6.0.0 | bcrypt advisory chain removed | 39-test baseline passed; direct bcrypt hash/compare compatibility test passed |
| mongoose | ^8.24.13 | ^9.13.4 | MongoDB/Mongoose advisory family removed | 39-test baseline passed; Mongoose models and ObjectId checks passed |
| multer | ^1.4.5-lts.2 | ^2.5.0 | Deprecated vulnerable upload line removed | Memory and array/single APIs retained; upload signature tests passed |
| nodemailer | ^9.1.1 | ^10.6.6 | Nodemailer advisory family removed | Transport creation API compatibility test passed |
| nodemon | ^3.1.14 | 3.1.11 | Remaining dev advisory removed | Development restart package only |

No runtime database credentials or SMTP credentials were used.

## Frontend and Admin Major Upgrades

| Package | Before | After | Security result | Compatibility evidence |
|---|---|---|---|---|
| react-router-dom | ^6.30.6 | ^7.18.7 | React Router advisories removed | Both apps build and lint successfully |
| Vite | ^5.4.21 | ^8.4.2 | Vite/esbuild advisories removed | Both production builds passed on Node 22 |
| ESLint | ^8.57.0 | ^9.39.5 | Remaining dev advisory chain removed | Flat configs added; both lint scripts pass |
| @vitejs/plugin-react | ^4.7.0 | ^6.3.1 | Compatible Vite 8 plugin | Both builds pass |
| eslint-plugin-react-hooks | ^4.6.2 | ^5.2.0 | Compatible React Hooks lint plugin | Both lint scripts pass |
| eslint-plugin-react-refresh | ^0.4.26 | ^0.5.8 | Compatible refresh lint plugin | Both lint scripts pass |
| @eslint/js | absent | ^9.39.5 | Flat config base | Both lint scripts pass |
| globals | absent | ^16.4.0 | Flat browser globals | Both lint scripts pass |

No React 19 migration was required for the routing upgrade.

## Source Changes

### Backend

- Added bcrypt 6 hash/compare compatibility test.
- Added Multer 2 memory storage compatibility test.
- Added Nodemailer 10 transport compatibility test.
- Updated backend package manifest and lockfile.
- Preserved existing password, upload and SMTP API usage.

### Frontend

- Migrated ESLint from `.eslintrc.cjs` behavior to `eslint.config.js`.
- Preserved browser globals and React 18 settings.
- Preserved React Refresh and React plugin rules.
- Upgraded React Router, Vite and lint tooling.

### Admin

- Migrated ESLint to flat config.
- Added explicit Vite 8 dependency.
- Upgraded React Router and toolchain dependencies.
- Preserved existing route declarations and context providers.

## Validation Results

### Backend

- 42 tests passed.
- Backend build passed.
- Backend source syntax passed.
- Full npm audit: 0 vulnerabilities.

### Frontend

- Production build passed on Vite 8.
- Lint passed.
- Full npm audit: 0 vulnerabilities.

### Admin

- Production build passed on Vite 8.
- Lint passed.
- Full npm audit: 0 vulnerabilities.

## Remaining Vulnerabilities

None are reported by the final npm audit runs for backend, frontend or admin.

## Pending Runtime Verification

The following remain runtime verification items, not unresolved package vulnerabilities:

- Mongoose 9 with a real MongoDB Atlas replica set and transactions.
- bcrypt 6 against real existing password hashes.
- Multer 2 with real profile/document uploads.
- Nodemailer 10 against a real SMTP provider.
- React Router 7 against browser navigation flows.
- Vite 8 against deployed frontend/admin environments.

## Compatibility Risks

### Mongoose 9

- Source models import successfully.
- Runtime query behavior, transactions and MongoDB driver behavior require a real database test.
- No migration or data change was executed.

### Bcrypt 6

- Hash comparison API remains compatible.
- Real login with existing bcrypt hashes should be tested after database configuration.

### Multer 2

- Memory and array/single APIs remain available.
- Disk profile uploads and Cloudinary stream integration require real-file tests.

### Nodemailer 10

- Transport creation API is compatible in source tests.
- Real SMTP/DKIM/recipient behavior requires external credentials.

### React Router 7

- Existing route declarations use APIs retained in React Router 7.
- Browser navigation, redirects and route guards require E2E tests.

### Vite 8

- Both production builds pass.
- A frontend bundle-size warning remains for a 506 KB main chunk.
- Deployment behavior and production asset serving require runtime verification.
