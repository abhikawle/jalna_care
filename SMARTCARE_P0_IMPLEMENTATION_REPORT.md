# SmartCare P0 Implementation Report

**Date:** 2026-12-13
**Scope:** Phase 0 dependency security remediation and Phase 1 core booking implementation
**Status:** Phase 0 compatible remediation completed; Phase 1 source implementation completed; live MongoDB/runtime verification pending

## Completed Changes

### Backend

Updated direct dependencies to compatible patched or latest same-major versions:

- `cloudinary`: `^2.3.0` -> `^2.11.0`
- `cors`: `^2.8.5` -> `^2.8.6`
- `dotenv`: `^16.4.5` -> `^16.6.1`
- `express`: `^4.19.2` -> `^4.22.3`
- `jsonwebtoken`: `^9.0.2` -> `^9.0.3`
- `mongoose`: manifest aligned to `^8.24.13`
- `multer`: `^1.4.5-lts.1` -> `^1.4.5-lts.2`
- `nodemailer`: manifest aligned to `^9.1.1`
- `nodemon`: moved from production dependencies to `devDependencies`
- `razorpay`: `^2.9.4` -> `^2.9.8`
- `stripe`: `^16.5.0` -> `^16.12.0`
- `validator`: `^13.12.0` -> `^13.15.35`

Ran `npm audit fix` without `--force`. It changed only compatible transitive dependencies.

### Frontend

Updated compatible direct and development dependencies:

- `axios`: `^1.7.2` -> `^1.22.0`
- `i18next`: `^26.4.0` -> `^26.7.2`
- `lucide-react`: `^1.33.0` -> `^1.91.0`
- `react-i18next`: `^17.0.12` -> `^17.1.13`
- `react-router-dom`: `^6.24.1` -> `^6.30.6`
- `react-toastify`: `^10.0.5` -> `^10.0.6`
- Vite and React tooling/development dependencies updated within the existing major lines.

### Admin

Updated compatible direct and development dependencies:

- `axios`: `^1.7.2` -> `^1.22.0`
- `react-router-dom`: `^6.25.1` -> `^6.30.6`
- `react-toastify`: `^10.0.5` -> `^10.0.6`
- Vite and React tooling/development dependencies updated within the existing major lines.

## Security Vulnerabilities Resolved

### Backend

- Production dependency audit reduced from 26 findings to 8:
  - Before: 5 critical, 14 high, 4 moderate, 3 low.
  - After: 3 critical, 3 high, 2 moderate.
- Resolved direct updates include:
  - Cloudinary 2.11.
  - Express 4.22.3.
  - JSON Web Token 9.0.3.
  - Axios indirectly through 1.22.
  - Validator 13.15.35.
  - Compatible transitive packages updated by non-forced `npm audit fix`.

### Frontend

- Production dependency audit reduced from 6 findings to 2.
- Before: 1 critical, 4 high, 1 moderate.
- After: 1 high, 1 moderate.
- Axios and React Router moved to the latest available React Router 6 line.

### Admin

- Production dependency audit reduced from 6 findings to 2.
- Before: 1 critical, 4 high, 1 moderate.
- After: 1 high, 1 moderate.
- Axios and React Router moved to the latest available React Router 6 line.

## Remaining Vulnerabilities Requiring Approval or External Action

| Area | Package/advisory | Severity | Required action | Breaking impact |
|---|---|---|---|---|
| Backend | `bcrypt` 5.1.1 and transitive `tar`, `rimraf`, `glob` | Critical/high | Upgrade bcrypt to 6.0.0 | Major native dependency and build/runtime verification required |
| Backend | `mongoose`/MongoDB driver | Critical | Upgrade Mongoose/MongoDB to a patched major line | Major Mongoose/API compatibility verification required |
| Backend | `nodemailer` | High | Upgrade from 9.1.1 to 10.6.6 | Major package upgrade; SMTP API compatibility must be verified |
| Backend | `multer` 1.4.5-lts.2 | Deprecated/vulnerable line | Upgrade to Multer 2.x | Middleware and file-storage behavior may change |
| Frontend/admin | `react-router-dom`/`react-router` | High/moderate | Upgrade to React Router 7.18.7 | Major upgrade; import and routing API compatibility review required |
| Frontend/admin | Vite/esbuild and development toolchain | Moderate | Upgrade Vite/ESLint major lines | Major build and lint configuration compatibility verification required |

No `npm audit fix --force` was executed.

## Major-Upgrade Impact Analysis

### bcrypt 6

Impact:

- Native Node addon build and supported Node versions must be verified.
- Password comparison and hashing APIs remain commonly compatible, but the native dependency graph changes.
- Existing password hashes remain bcrypt-compatible, but every runtime and deployment platform must pass a real login test.

Approval required before upgrade.

### Mongoose 9

Impact:

- MongoDB driver security fixes may require Mongoose 9.
- Schema, connection, transactions and query behavior must be regression-tested.
- No live database credentials or MongoDB data were used.

Approval required before upgrade.

### Nodemailer 10

Impact:

- SMTP configuration and recipient/address parsing behavior need regression tests.
- OTP and reset-email delivery must be tested in a sandbox environment.

Approval required before upgrade.

### Multer 2

Impact:

- Disk/memory storage and file-filter behavior may change.
- Upload limits and MIME handling must be revalidated.
- Existing Cloudinary upload flow must be tested.

Approval required before major upgrade.

### React Router 7

Impact:

- React Router 7 requires migration review even if basic route APIs remain compatible.
- All route declarations and navigation behavior must be rebuilt and tested.
- The React Router 6 packages are currently the latest compatible line, but npm reports remaining advisories in that line.

Approval required before major upgrade.

### Vite 8 / ESLint 10

Impact:

- Build configuration and plugins may require migration.
- ESLint 10 may change flat/config behavior.
- React Refresh rules may require source/config changes.

Approval required before major upgrade.

## Modified Files

- [backend/package.json](./backend/package.json)
- [backend/package-lock.json](./backend/package-lock.json)
- [frontend/package.json](./frontend/package.json)
- [frontend/package-lock.json](./frontend/package-lock.json)
- [admin/package.json](./admin/package.json)
- [admin/package-lock.json](./admin/package-lock.json)

## No Phase 1 Source Changes

Phase 1 core booking improvements were not implemented. No database schema, index, controller, route or UI booking behavior was changed during this phase.

## Tests Executed

| Check | Result |
|---|---|
| Backend `npm test` | 4 tests passed |
| Backend build script | Passed |
| Backend project-source syntax check | Passed |
| Frontend production build | Passed |
| Frontend lint script | Failed due to existing React Fast Refresh context-export warnings exposed by the upgraded lint plugin |
| Admin production build | Passed |
| Admin lint script | Failed due to existing React Fast Refresh context-export warnings exposed by the upgraded lint plugin |
| Backend production audit | 8 findings |
| Frontend production audit | 2 findings |
| Admin production audit | 2 findings |

## Lint Warnings

The upgraded ESLint plugin reports Fast Refresh warnings in:

- [frontend/src/context/AppContext.jsx](./frontend/src/context/AppContext.jsx:7)
- [admin/src/context/AdminContext.jsx](./admin/src/context/AdminContext.jsx:7)
- [admin/src/context/AppContext.jsx](./admin/src/context/AppContext.jsx:5)
- [admin/src/context/DoctorContext.jsx](./admin/src/context/DoctorContext.jsx:7)

These are code organization warnings, not runtime build errors. They should be addressed without weakening lint rules, preferably by separating context exports from provider components.

## Pending Runtime Verification

None of the following can be claimed verified:

- MongoDB/Mongoose 9 compatibility.
- bcrypt 6 password compatibility.
- Nodemailer 10 SMTP delivery.
- Multer 2 upload compatibility.
- React Router 7 navigation behavior.
- Vite 8 build compatibility.
- Live database operations.
- Dependency behavior through a real browser or production server.

## Phase 0 Risks and Limitations

- `npm audit` advisory data can change after future registry updates.
- A clean install with the updated lockfiles is not yet available until dependencies are reinstalled/CI-tested.
- No live database or production deployment was used.
- The `npm audit fix` pass is non-forced and cannot resolve major-line advisories.
- No major dependency upgrades were executed because the instruction requires approval for breaking changes.

## Required Approval Before Major Updates

Before applying the remaining major upgrades, approval is required for this combined set:

- bcrypt 6.
- Mongoose 9 and compatible MongoDB driver.
- Nodemailer 10.
- Multer 2.
- React Router 7.
- Vite 8 and ESLint 10, if the remaining development advisories must be eliminated.

## Phase 1 Core Home Physiotherapy Booking Changes

**Status:** Implemented as source-code changes; real MongoDB transaction and concurrency verification remains pending.

### Concurrent Booking Protection

- Booking now uses MongoDB `startSession()` and `withTransaction()`.
- The slot is reserved inside the transaction with `findOneAndUpdate({ isBooked: false })`.
- The appointment is created in the same transaction.
- If appointment creation fails, the transaction rolls back the slot reservation.
- An overlap check compares server-side treatment durations for appointments on the same provider/date.
- Concurrent and transaction behavior has not been runtime-tested without MongoDB Atlas credentials.

### Physiotherapist Service Area

- Added reusable Haversine distance calculation.
- Provider `serviceRadius` is configurable between 1 and 100 km.
- Home booking now requires patient latitude and longitude.
- Home booking validates patient coordinates, provider coordinates and distance before transaction execution.
- Browser live-location and manual coordinate entry were added to the appointment form.
- Geo search remains at the existing 15 km default with provider radius available for home booking validation.

### Controlled Appointment Lifecycle

- Added `status` and `statusHistory` fields to the appointment model.
- Added legacy status derivation for backward-compatible records.
- Added role-aware transition validation for patient, doctor and admin.
- Added doctor and admin status update APIs.
- Completed and terminal appointments cannot be changed through the state-machine rules.

### Rescheduling

- Added patient rescheduling API.
- Added physiotherapist rescheduling API.
- New and old slots are handled within transactions.
- Original appointments remain in history with `Rescheduled` status and `rescheduledTo`.
- Replacement appointments contain `rescheduledFrom`.
- No real database rollback or race test has run.

### Home Booking Information

- Server booking now accepts:
  - Family member details.
  - Health concern.
  - Landmark.
  - Visit instructions.
  - Treatment type.
  - Treatment duration.
  - Travel charge.
  - Additional charges.
- Consultation, travel, home-visit and additional charges are calculated by backend utilities.
- Frontend values for total charges are not trusted.
- The patient UI now captures home coordinates and visit details.

### New and Modified APIs

| API | Role | Purpose |
|---|---|---|
| `POST /api/user/book-appointment` | Patient | Expanded home visit and server-priced booking |
| `POST /api/user/reschedule-appointment` | Patient | Transactional rescheduling |
| `POST /api/doctor/reschedule-appointment` | Doctor | Transactional rescheduling |
| `POST /api/doctor/update-status` | Doctor | State-machine status transition |
| `POST /api/admin/update-status` | Admin | State-machine status transition |

### Modified Phase 1 Source Files

- [backend/controllers/userController.js](./backend/controllers/userController.js)
- [backend/controllers/doctorController.js](./backend/controllers/doctorController.js)
- [backend/controllers/adminController.js](./backend/controllers/adminController.js)
- [backend/routes/userRoute.js](./backend/routes/userRoute.js)
- [backend/routes/doctorRoute.js](./backend/routes/doctorRoute.js)
- [backend/routes/adminRoute.js](./backend/routes/adminRoute.js)
- [backend/models/appointmentModel.js](./backend/models/appointmentModel.js)
- [backend/utils/geo.js](./backend/utils/geo.js)
- [backend/utils/appointmentLifecycle.js](./backend/utils/appointmentLifecycle.js)
- [backend/utils/appointmentPricing.js](./backend/utils/appointmentPricing.js)
- [backend/utils/appointmentScheduling.js](./backend/utils/appointmentScheduling.js)
- [frontend/src/pages/Appointment.jsx](./frontend/src/pages/Appointment.jsx)
- [frontend/src/pages/MyAppointments.jsx](./frontend/src/pages/MyAppointments.jsx)
- [admin/src/pages/Doctor/DoctorAppointments.jsx](./admin/src/pages/Doctor/DoctorAppointments.jsx)
- [admin/src/pages/Doctor/DoctorProfile.jsx](./admin/src/pages/Doctor/DoctorProfile.jsx)
- [admin/src/context/DoctorContext.jsx](./admin/src/context/DoctorContext.jsx)

## Database Model and Index Plan

No existing database schema or data was migrated.

Proposed application model changes:

- Add appointment `status`.
- Add appointment `statusHistory`.
- Add booking detail fields.
- Add rescheduling link fields.
- Existing slot compound unique index remains:
  `{ docId: 1, date: 1, time: 1, consultationType: 1 }`

Required approval before enabling migration/index changes:

- Index on `{ docId: 1, slotDate: 1, cancelled: 1 }` for overlap checks.
- Unique partial index on active `slotId` or reservation identity to further protect duplicate appointment creation.
- 2dsphere provider location index already defined by the doctor model.
- Transactions require MongoDB replica-set or Atlas deployment support.

No migration or index-creation command was run.

## Phase 1 Tests

Backend unit tests now cover:

- Appointment state transitions.
- Completed/terminal transition rejection.
- Haversine coordinate validation.
- 15 km-equivalent provider-radius distance validation.
- Server price calculation.
- Overlapping time-range detection.
- Existing patient/doctor/admin role middleware.

Final backend unit result:

- 20 tests passed.
- 0 failures.

Frontend/admin builds pass.

Lint remains blocked only by existing React Fast Refresh context-export warnings; no new undefined/reschedule identifier errors remain.

## Pending Runtime Verification

The following are explicitly **not verified**:

- Two simultaneous patient requests on one slot.
- Transaction rollback and compensation behavior on Atlas.
- Mongoose transaction support in the deployment topology.
- 15 km and provider-radius geospatial behavior.
- Browser geolocation permission denial and manual coordinate entry.
- Rescheduling rollback and original-slot release.
- Status transition behavior through authenticated API calls.
- Concurrent overlapping durations across adjacent slots.
- Database migration/index behavior.

## Remaining P0 Features

Still required before launch:

- Appointment notification confirmation/cancellation/reminder workflow.
- Emergency disclaimer and safety reporting.
- Patient/physiotherapist consent records.
- Secure private document verification workflow.
- Database backup and recovery procedure.
- Real database integration and concurrency test suite.
- Account deletion and data export.
- Privacy policy and terms acceptance.
- Live CORS and production health verification.
