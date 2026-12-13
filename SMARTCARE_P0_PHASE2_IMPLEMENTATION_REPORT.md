# SmartCare P0 Phase 2 Implementation Report

**Date:** 2026-12-13
**Scope:** Professional verification, secure documents, home visit safety, and notifications
**Status:** Phase 2 source implementation complete; database and external-service runtime verification pending

## 1. Completed Features

### Professional Verification

- Expanded professional verification statuses:
  - Draft
  - Pending Verification
  - Under Review
  - Additional Information Required
  - Approved
  - Rejected
  - Suspended
- Added verification history, responsible administrator, status reason and verification date fields.
- Added legacy status normalization for `pending`, `verified`, `rejected`, and `suspended`.
- Prevented unapproved and inactive physiotherapists from appearing in public list/search and booking flows.
- Added admin verification status transitions and professional verification notifications.

### Secure Documents

- Added private professional document metadata storage.
- Added PDF, JPG, PNG and WebP MIME allowlisting.
- Added file-size limits and file-signature validation.
- Added randomized public IDs and private authenticated Cloudinary upload mode.
- Added short-lived signed-document access.
- Added document access logging.
- Added doctor-document upload/list/delete routes and admin signed-document access.
- The upload API fails safely with `503` when private document storage credentials are unavailable.
- Private document URLs are not returned during normal document listing.

### Home Visit Safety

- Added optional patient-location consent fields.
- Added authorized home-address access for doctors with confirmed or active appointments.
- Added appointment-specific 6-digit arrival OTP generation and verification.
- Added 10-minute OTP expiration and five-attempt limit.
- Added single-use OTP validation and hashed OTP storage.
- Added patient treatment-completion acknowledgement.
- Added safety report submission and restricted admin review.
- Added an in-application emergency-service disclaimer.
- OTP values are not written to application logs.

### Notifications

- Added a notification model for patient, doctor and admin recipients.
- Added read/unread state, timestamps and deduplicated notification keys.
- Added patient, doctor and admin notification APIs.
- Added patient and doctor notification interfaces.
- Added notification creation for booking requests, professional verification changes and appointment status changes.
- Notification persistence failures do not cancel or duplicate successful appointment state changes.
- Email/SMS/WhatsApp/push delivery remain external-service integrations.

### Frontend Integration

- Patient notifications list and mark-read.
- Patient safety report form.
- Patient arrival OTP verification controls.
- Patient treatment-completion acknowledgement.
- Patient appointment-location consent control.
- Physiotherapist verification document upload page.
- Physiotherapist doctor notifications page.
- Physiotherapist arrival OTP generation and lifecycle controls.
- Admin safety report page.
- Admin verification tabs for under-review and additional-information states.

## 2. Modified Files

### New Backend Models

- [backend/models/professionalDocumentModel.js](./backend/models/professionalDocumentModel.js)
- [backend/models/notificationModel.js](./backend/models/notificationModel.js)
- [backend/models/safetyReportModel.js](./backend/models/safetyReportModel.js)

### New Backend Controllers/Routes

- [backend/controllers/documentController.js](./backend/controllers/documentController.js)
- [backend/controllers/notificationController.js](./backend/controllers/notificationController.js)
- [backend/controllers/safetyController.js](./backend/controllers/safetyController.js)
- [backend/controllers/arrivalController.js](./backend/controllers/arrivalController.js)
- [backend/routes/documentRoute.js](./backend/routes/documentRoute.js)
- [backend/routes/notificationRoute.js](./backend/routes/notificationRoute.js)
- [backend/routes/safetyRoute.js](./backend/routes/safetyRoute.js)
- [backend/routes/appointmentSafetyRoute.js](./backend/routes/appointmentSafetyRoute.js)

### New Utilities

- [backend/utils/arrivalOtp.js](./backend/utils/arrivalOtp.js)
- [backend/utils/notifications.js](./backend/utils/notifications.js)
- [backend/utils/professionalVerification.js](./backend/utils/professionalVerification.js)

### Modified Core Files

- [backend/models/doctorModel.js](./backend/models/doctorModel.js)
- [backend/models/appointmentModel.js](./backend/models/appointmentModel.js)
- [backend/controllers/adminController.js](./backend/controllers/adminController.js)
- [backend/controllers/doctorController.js](./backend/controllers/doctorController.js)
- [backend/controllers/userController.js](./backend/controllers/userController.js)
- [backend/middleware/authUser.js](./backend/middleware/authUser.js)
- [backend/middleware/authDoctor.js](./backend/middleware/authDoctor.js)
- [backend/middleware/authAdmin.js](./backend/middleware/authAdmin.js)
- [backend/middleware/documentUpload.js](./backend/middleware/documentUpload.js)
- [backend/server.js](./backend/server.js)

### Frontend and Admin

- [frontend/src/pages/Notifications.jsx](./frontend/src/pages/Notifications.jsx)
- [frontend/src/pages/SafetyReport.jsx](./frontend/src/pages/SafetyReport.jsx)
- [frontend/src/pages/MyAppointments.jsx](./frontend/src/pages/MyAppointments.jsx)
- [frontend/src/App.jsx](./frontend/src/App.jsx)
- [admin/src/pages/Admin/AdminSafety.jsx](./admin/src/pages/Admin/AdminSafety.jsx)
- [admin/src/pages/Admin/VerifyProviders.jsx](./admin/src/pages/Admin/VerifyProviders.jsx)
- [admin/src/pages/Doctor/DoctorDocuments.jsx](./admin/src/pages/Doctor/DoctorDocuments.jsx)
- [admin/src/pages/Doctor/DoctorNotifications.jsx](./admin/src/pages/Doctor/DoctorNotifications.jsx)
- [admin/src/pages/Doctor/DoctorAppointments.jsx](./admin/src/pages/Doctor/DoctorAppointments.jsx)
- [admin/src/context/DoctorContext.jsx](./admin/src/context/DoctorContext.jsx)
- [admin/src/App.jsx](./admin/src/App.jsx)
- [admin/src/components/Sidebar.jsx](./admin/src/components/Sidebar.jsx)

## 3. New and Updated APIs

| API | Authentication | Purpose |
|---|---|---|
| `GET/POST /api/notifications/patient/*` | Patient | List/read patient notifications |
| `GET/POST /api/notifications/doctor/*` | Doctor | List/read physiotherapist notifications |
| `GET/POST /api/notifications/admin/*` | Admin | List/read admin notifications |
| `POST /api/documents/doctor/upload` | Doctor | Upload private professional documents |
| `GET /api/documents/doctor/list` | Doctor | List owned documents |
| `POST /api/documents/doctor/signed-url/:documentId` | Doctor | Generate short-lived owned-document URL |
| `POST /api/documents/doctor/delete/:documentId` | Doctor | Delete owned document |
| `POST /api/documents/admin/signed-url/:documentId` | Admin | Generate short-lived verification document URL |
| `POST /api/safety/patient` | Patient | Submit patient safety report |
| `POST /api/safety/doctor` | Doctor | Submit physiotherapist safety report |
| `GET /api/safety/admin` | Admin | Review safety reports |
| `POST /api/safety/admin/review` | Admin | Resolve, dismiss or review a report |
| `POST /api/appointment-safety/doctor/generate-arrival-otp` | Doctor | Generate appointment arrival OTP |
| `POST /api/appointment-safety/doctor/address` | Doctor | Access authorized confirmed home-visit address |
| `POST /api/appointment-safety/patient/verify-arrival-otp` | Patient | Verify appointment-specific arrival OTP |
| `POST /api/appointment-safety/patient/acknowledge-completion` | Patient | Acknowledge treatment completion |
| `POST /api/appointment-safety/patient/location-consent` | Patient | Enable/disable optional location sharing consent |

## 4. Database Model Changes

New collections or documents:

- `professionalDocument`
- `notification`
- `safetyReport`

Modified:

- `doctor`: verification status expansion, active flag, languages, qualifications, verification history.
- `appointment`: status history already added in Phase 1, plus:
  - arrival OTP hash
  - OTP expiry
  - OTP attempts
  - OTP used timestamp
  - patient completion acknowledgement
  - location-sharing consent and timestamp

No migration or index creation was executed.

Recommended migration/index plan for approval:

- 2dsphere index on `doctor.location`.
- Index on `{ docId: 1, status: 1 }` for professional documents.
- Index on `{ recipientRole: 1, recipientId: 1, createdAt: -1 }` for notifications.
- Unique sparse index on `notification.dedupeKey`.
- Indexes on `{ status: 1, createdAt: -1 }` and `{ appointmentId: 1 }` for safety reports.
- Backfill legacy verification statuses and active flags.
- Hash all OTP values only at rest.

## 5. Security Improvements

- Professional document URLs are not public.
- Document signature, MIME, size and random-name checks are enforced.
- Document access is limited to owning doctors and administrators.
- Safety reports require role authentication and appointment ownership checks.
- Notification APIs enforce recipient ownership.
- Arrival OTP is hashed and expires after 10 minutes.
- Arrival OTP is single-use and limited to five attempts.
- Only approved and active providers are public and eligible for appointment management.
- Verification transitions require administrator role and are validated.
- Notification content excludes sensitive health details and full addresses.
- No OTP, private URL or Cloudinary credential is written to application logs.

## 6. Dependency Vulnerabilities Remaining

Final npm audit totals:

- Backend: 8 production findings - 3 critical, 3 high, 2 moderate.
- Frontend: 2 findings - 1 high, 1 moderate.
- Admin: 2 findings - 1 high, 1 moderate.

Unresolved packages and blockers:

- Backend `bcrypt` 5 requires major upgrade to 6.
- Backend Mongoose/MongoDB driver security line requires major Mongoose upgrade.
- Backend Nodemailer 9 requires major upgrade to 10 for remaining advisory fixes.
- Backend Multer 1.x remains vulnerable/deprecated; Multer 2.x requires approved breaking upgrade.
- Frontend/admin React Router 6 has remaining advisories; patched line requires React Router 7 major migration.
- Frontend/admin Vite/esbuild and development toolchain advisories require major Vite/ESLint remediation.

No breaking dependency upgrade was executed without approval.

## 7. Tests Executed and Results

### Backend

- 28 backend unit tests passed.
- Tests cover:
  - Appointment lifecycle transitions.
  - JWT role middleware.
  - Geo/Haversine validation.
  - Price calculation.
  - Overlap detection.
  - Arrival OTP generation and hash separation.
  - PDF/PNG signature validation.
  - Professional verification transitions.

### Builds

- Patient frontend production build passed.
- Admin frontend production build passed.
- Backend build script passed.
- Backend source syntax check passed.

### Lint

- Patient lint has no errors; one existing Fast Refresh context-export warning remains.
- Admin lint has no new implementation errors; existing context Fast Refresh warnings remain.

### Dependency Audits

- Backend: 8 findings.
- Frontend: 2 findings.
- Admin: 2 findings.

## 8. External Service Requirements

- MongoDB Atlas or managed MongoDB for real transaction/document tests.
- Cloudinary private/authenticated storage credentials for document uploads and signed URLs.
- SMTP or transactional email provider for notification delivery.
- SMS/WhatsApp/push provider only if later approved.
- Backup and document-retention policy.

No paid service or real credential was activated.

## 9. Runtime Verification Pending

The following cannot be claimed working yet:

- MongoDB persistence of new verification/document/notification/safety models.
- Real Cloudinary authenticated upload, signed URL, replacement and deletion.
- Real document access authorization against database records.
- OTP delivery and patient display in a deployed environment.
- OTP expiration and reuse behavior in MongoDB.
- Professional verification state changes with real accounts.
- Notification ownership and duplicate prevention in database.
- Safety report workflows with real synthetic accounts.
- Concurrent document uploads.
- Production CORS and credentials.

## 10. Remaining P0 Features

- Real email notification delivery.
- Physio verification document replacement UI.
- Reminder scheduling.
- Full in-app and appointment status timeline.
- Signed URL download audit reporting.
- Database backup and retention.
- Privacy consent storage and account deletion.
- Safety report SLA and escalation.
- Live database integration/concurrency tests.

## 11. Risks and Limitations

- Transaction-safe booking is still runtime pending.
- Private Cloudinary credentials must be configured later.
- Multer remains on the 1.x line until an approved major upgrade.
- The OTP is currently delivered through a doctor-facing API response and should be replaced by an approved secure SMS/email delivery service before production.
- Document review UI lists metadata but signed document viewing is backend-authorized only.
- Notification delivery is in-app only.
- No production patient or professional data was modified.
