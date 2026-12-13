# SmartCare P0 Phase 3 Implementation Report

**Date:** 2026-12-13
**Scope:** Patient experience, privacy, account management, support, discovery and remaining P0 preparation
**Status:** Phase 3 source implementation complete; database and external-service runtime verification pending

## 1. Completed Features

### Saved Addresses

- Added saved-address fields to patient profiles.
- Supports Home, Work and Other labels.
- Supports complete address, city, state, PIN code, landmark and coordinates.
- Supports default-address selection.
- Added add, list, update and delete APIs.
- Added patient address/family management UI.
- Deleted or edited addresses do not alter historical appointment address snapshots.
- Address access is ownership-checked through the patient JWT.

### Family Profiles

- Added family member name, relationship, age, date of birth and health information.
- Added minor guardian-consent validation.
- Added add, edit, list and delete APIs.
- Added family-profile UI.
- Appointment history and treatment-history access remain subject to real appointment/database verification.

### Patient Dashboard

- Existing dashboard already includes upcoming/completed appointments and nearby-provider actions.
- Added patient address/family, support and privacy navigation.
- Added notification, profile, history and appointment actions.
- Pending appointment count remains runtime-verifiable only after live appointment data is available.

### Discovery

- Preserved 15 km nearby search.
- Added backend and UI filters for language and availability.
- Existing filters cover name/query, specialty, district, taluka, gender, experience, visit type and sorting.
- Search sorts include rating, distance, fee, experience and availability.
- Added favorite physiotherapist toggle and recent-view tracking APIs.
- Verified/active provider filtering remains enforced by existing public search and list filters.

### Reviews

- Existing review submission is appointment-owner, completed-appointment aware.
- Existing duplicate review update behavior remains supported.
- Added review report submission.
- Added professional response API and doctor UI action.
- Added review report storage for admin moderation.

### Privacy and Consent

- Added privacy, terms and medical/emergency disclaimer page.
- Added draft policy version and consent-history storage fields.
- Added UI consent controls for medical-information and location sharing.
- Added consent timestamp/history API.
- Policies are explicitly marked draft and require qualified legal review.

### Account Management

- Added secure password-reset flow through existing OTP infrastructure.
- Added direct change-password API.
- Added personal data export API and JSON download UI.
- Added account deletion request and cancellation APIs.
- Added account-deactivation login restriction.
- Data export includes the patient profile and appointment history.
- Permanent deletion is intentionally not implemented without retention-policy approval.

### Support

- Added centralized support-ticket model and APIs.
- Added categories for appointment, professional, payment, technical, safety and general support.
- Added unique ticket numbers and ticket status history.
- Added Open → Under Review → In Progress → Resolved → Closed transitions.
- Added patient support UI.
- Added restricted admin support queue and response workflow.
- Safety reports remain an integrated safety category rather than duplicate support data.

### Homepage and Navigation

- Existing homepage and navigation preserve home physiotherapy as the primary service.
- Added addresses/family, support, privacy and safety pages to patient navigation.
- No P2/P3 services were implemented as functional features.

### Backup and Recovery

- Added safe PowerShell backup script.
- Added guarded restore script that requires `RESTORE`.
- Added MongoDB backup and recovery documentation.
- No backup or restore was executed.

## 2. Modified and New Files

### Backend Models

- [backend/models/userModel.js](./backend/models/userModel.js)
- [backend/models/supportTicketModel.js](./backend/models/supportTicketModel.js)
- [backend/models/reviewReportModel.js](./backend/models/reviewReportModel.js)
- [backend/models/doctorModel.js](./backend/models/doctorModel.js)

### Backend Controllers and Routes

- [backend/controllers/patientManagementController.js](./backend/controllers/patientManagementController.js)
- [backend/controllers/supportTicketController.js](./backend/controllers/supportTicketController.js)
- [backend/controllers/reviewController.js](./backend/controllers/reviewController.js)
- [backend/routes/patientManagementRoute.js](./backend/routes/patientManagementRoute.js)
- [backend/routes/supportTicketRoute.js](./backend/routes/supportTicketRoute.js)
- [backend/routes/reviewRoute.js](./backend/routes/reviewRoute.js)
- [backend/server.js](./backend/server.js)

### Utilities

- [backend/utils/supportLifecycle.js](./backend/utils/supportLifecycle.js)

### Frontend

- [frontend/src/pages/PatientData.jsx](./frontend/src/pages/PatientData.jsx)
- [frontend/src/pages/Support.jsx](./frontend/src/pages/Support.jsx)
- [frontend/src/pages/Privacy.jsx](./frontend/src/pages/Privacy.jsx)
- [frontend/src/pages/Settings.jsx](./frontend/src/pages/Settings.jsx)
- [frontend/src/pages/Doctors.jsx](./frontend/src/pages/Doctors.jsx)
- [frontend/src/components/DoctorCard.jsx](./frontend/src/components/DoctorCard.jsx)
- [frontend/src/App.jsx](./frontend/src/App.jsx)
- [frontend/src/components/PatientSidebar.jsx](./frontend/src/components/PatientSidebar.jsx)

### Admin

- [admin/src/pages/Admin/AdminSupport.jsx](./admin/src/pages/Admin/AdminSupport.jsx)
- [admin/src/context/DoctorContext.jsx](./admin/src/context/DoctorContext.jsx)
- [admin/src/pages/Doctor/DoctorAppointments.jsx](./admin/src/pages/Doctor/DoctorAppointments.jsx)
- [admin/src/App.jsx](./admin/src/App.jsx)
- [admin/src/components/Sidebar.jsx](./admin/src/components/Sidebar.jsx)

### Backup Preparation

- [scripts/mongodb-backup.ps1](./scripts/mongodb-backup.ps1)
- [scripts/mongodb-restore.ps1](./scripts/mongodb-restore.ps1)
- [MONGODB_BACKUP_RECOVERY.md](./MONGODB_BACKUP_RECOVERY.md)

## 3. New and Updated APIs

| API | Authentication | Purpose |
|---|---|---|
| `GET/POST /api/patient/addresses/*` | Patient | Saved-address CRUD |
| `GET/POST /api/patient/family/*` | Patient | Family-profile CRUD |
| `POST /api/patient/consent` | Patient | Consent history |
| `POST /api/patient/export` | Patient | Personal-data export |
| `POST /api/patient/deletion-request*` | Patient | Controlled deletion request/cancel |
| `POST /api/patient/change-password` | Patient | Direct password change |
| `POST /api/patient/favorite-doctor` | Patient | Toggle favorite provider |
| `POST /api/patient/recent-doctor` | Patient | Record recent provider view |
| `POST /api/support/create` | Patient | Create support ticket |
| `GET /api/support/mine` | Patient | List owned tickets |
| `GET /api/support/:ticketId` | Patient | Get owned ticket |
| `GET /api/support/admin/all` | Admin | List all tickets |
| `POST /api/support/admin/update` | Admin | Update ticket and respond |
| `POST /api/review/report` | Patient | Report inappropriate review |
| `POST /api/review/respond` | Doctor | Professional review response |

## 4. Database Model Changes

No migration or schema command was executed.

Patient model additions:

- Saved addresses.
- Family members.
- Favorite providers.
- Recently viewed providers.
- Consent history.
- Account deletion request.
- Deactivation state.
- Data export timestamp.

New models:

- `supportTicket`.
- `reviewReport`.

Recommended indexes:

- `{ userId: 1, createdAt: -1 }` for support tickets.
- Unique `ticketNumber`.
- `{ status: 1, createdAt: -1 }` for support/review reports.
- `favoriteDoctors` and `recentlyViewedDoctors` arrays do not require dedicated indexes for the current volume.
- Compound indexes for address/family subdocuments are not required without separate collections.

## 5. Security Improvements

- Patient address, family and export APIs require patient JWT authentication.
- Address/family subdocuments are loaded only through the authenticated user ID.
- Support tickets are owner-filtered for patient access.
- Review reports require patient auth and optional appointment ownership.
- Professional responses require doctor auth.
- Account deletion is a pending request, not immediate destructive deletion.
- Data export is available only to the authenticated patient.
- Support and review reports restrict sensitive operations to their role.
- Minor family members require guardian consent.
- Draft consent history is timestamped and versioned.

## 6. Test Results

### Backend

- 31 backend tests passed.
- New tests cover:
  - Saved-address normalization.
  - Invalid address-label fallback.
  - Support-ticket status transitions.
- Existing tests continue to cover roles, lifecycle, overlap, geo, price and document/OTP verification utilities.

### Builds

- Frontend production build passed.
- Admin production build passed.
- Backend syntax/build check passed.

### Lint

- Frontend lint has no errors; one existing Fast Refresh context-export warning remains.
- Admin lint has no errors; existing context Fast Refresh warnings remain.

### Dependency Audits

- Backend: 8 findings.
- Frontend: 2 findings.
- Admin: 2 findings.

Major upgrades remain:

- Bcrypt 6.
- Mongoose 9.
- Nodemailer 10.
- Multer 2.
- React Router 7.
- Vite/ESLint major lines, if development advisories must be eliminated.

## 7. Pending Runtime Verification

- MongoDB persistence and subdocument ownership.
- Address editing/deletion without historical appointment changes.
- Family-member booking and guardian consent.
- Data export completeness.
- Deletion-request workflow and controlled anonymization.
- Support ticket ownership and admin responses.
- Review reports and professional responses.
- Favorite/recent provider persistence.
- Search language/availability filters with real provider records.
- Password-change and account-deactivation flows.
- Backup restore drill.

## 8. Remaining P0 Requirements

- Live database integration and concurrency tests.
- Final privacy/legal policy approval.
- Controlled account deletion/anonymization implementation.
- Email notification delivery.
- Reminder scheduling.
- Complete professional response moderation UI.
- Secure private document runtime verification.
- Database backup/restore execution.
- Production payment and notification provider configuration.

## 9. External Service Requirements

- MongoDB Atlas.
- SMTP or transactional email.
- Cloudinary private storage.
- SMS provider where OTP delivery is enabled.
- Optional push/WhatsApp provider.
- Atlas backup/continuous recovery service.
- Approved legal and medical professional policy review.

## 10. Risks and Limitations

- Data export is generated synchronously and may need background processing for large records.
- Account deletion is a review request only; it does not anonymize or delete records.
- Family health-information storage requires strict production consent and retention controls.
- Support ticket and review report models are source-level and database-untested.
- Saved address coordinates require geocoding/provider validation in runtime testing.
- Draft privacy/legal content is not legal or regulatory certification.
- No paid external service was activated.
- No database migration or production data modification was performed.
