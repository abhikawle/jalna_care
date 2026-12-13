# SMARTCARE JALNA - Complete Project Audit

**Audit date:** 2026-12-13
**Scope:** frontend, admin panel, backend APIs, MongoDB models, authentication, deployment configuration
**Audit mode:** read-only initial audit

## Implementation Status - Approved Fix Batch

**Updated:** 2026-12-13

The following fixes were implemented after approval:

- Added patient, doctor and admin role claims to newly issued JWTs.
- Added short-lived JWT expiration for patient and doctor tokens.
- Updated auth middleware to require the correct role.
- Protected review deletion and moderation read routes with admin authentication.
- Protected review ownership for submission and review-status checks.
- Added past-date/past-time booking validation.
- Added duplicate patient email/phone detection.
- Fixed the admin dashboard date variable.
- Normalized slot ownership comparison.
- Added restricted upload MIME types, size limits and randomized filenames.
- Added startup database readiness handling and a `/health` endpoint.
- Added a basic API auth rate-limit guard.
- Removed hardcoded seed/admin passwords and added environment-based seed passwords.
- Redacted committed environment values and retained `.env.example` placeholders.
- Added backend Node test support and role middleware tests.

## 1. Project Architecture and Technology Stack

### Applications

- **Patient frontend:** React 18, Vite, React Router, Axios, i18next, React Toastify, Tailwind CSS.
- **Admin/physiotherapist panel:** React 18, Vite, React Router, Axios, React Toastify, Tailwind CSS.
- **Backend:** Node.js 22, Express 4, Mongoose 8, JWT, bcrypt, Multer, Cloudinary, Nodemailer/Twilio, Stripe/Razorpay.
- **Database:** MongoDB Atlas through Mongoose.
- **Deployment:** separate Vercel configuration for the frontend/admin/backend, plus backend Netlify configuration.

### Architecture

The project uses three independently deployed frontends/services:

```text
Patient frontend (5173/5174/Vercel)
            |
            v
Backend Express API (4000/4005/Render/Vercel/Netlify)
            |
            v
MongoDB Atlas

Admin/Physiotherapist panel (5174/Vercel)
            |
            v
Backend Express API
```

### Backend Models

- `userModel`: patient account, profile, phone/email, location and preferences.
- `doctorModel`: physiotherapist, clinic, verification, availability, geo-location and embedded reviews.
- `appointmentModel`: patient, provider, slot, payment and review state.
- `slotModel`: provider slots and booked state.
- `otpModel`: hashed password-reset/login OTP records.
- `districtModel` and `talukaModel`: Maharashtra location hierarchy.

## 2. Existing Feature Inventory

| Area | Implemented features |
|---|---|
| Patient | Email/password registration and login, OTP controller routes, profile, location fields, appointments, cancellation, reviews, payments |
| Physiotherapist | Registration, login, profile update, dashboard, appointment management, completion/cancellation, slot creation and deletion |
| Admin | Password login, dashboard, physician list, appointment list, provider verification, review moderation |
| Discovery | Text search, district/taluka filters, speciality, gender, experience, visit type, sorting, pagination, geospatial 15 km search |
| Appointments | Slot availability, slot booking, cancellation, payment integration hooks, appointment history view |
| Content | About/contact pages, language switcher, notification/settings pages, responsive layouts |
| Deployment | Vercel and Netlify configuration; environment-based API URL configuration |

## 3. Feature-wise Working Status

| Feature | Status | Evidence |
|---|---|---|
| Frontend production build | **Verified passing** | Vite build completed successfully. |
| Admin production build | **Verified passing** | Vite build completed successfully. |
| Backend syntax/build check | **Verified passing** | Backend build script passed; all checked JavaScript files passed `node --check`. |
| Frontend lint | **Verified passing** | ESLint completed with no findings. |
| Admin lint | **Verified passing** | ESLint completed with no findings. |
| MongoDB startup | **Failed** | Atlas SRV hostname `cluster0.xu0zwnn.mongodb.net` returned `ENOTFOUND` from local and external DNS. |
| Patient/doctor/admin auth | **Code-reviewed; runtime not verified** | Password hashing exists, but token role/expiration design is inconsistent. |
| Nearby search | **Code-reviewed; database runtime not verified** | Backend uses MongoDB `$geoNear`, 15,000-metre limit and verified-provider filtering. |
| Slot booking | **Partially verified by code review** | Slot update is conditional and appointment creation compensates on failure, but past dates and transactions are not fully protected. |
| Admin provider verification | **Code-reviewed** | Status and verification flags are implemented. |
| Review submission | **Code-reviewed; behavior defects exist** | Backend review paths are inconsistent and one allows deletion without authentication. |
| Forgot password | **Partially implemented** | OTP/reset backend exists, but phone/email delivery and UI coverage require environment/runtime verification. |

## 4. Identified Bugs and Defects

### P0 - Critical security or data integrity

| Issue | Evidence and impact | Recommended solution | Complexity |
|---|---|---|---|
| Public review deletion endpoint | [backend/routes/reviewRoute.js:15](./backend/routes/reviewRoute.js:15) maps `/delete` directly to `deleteReview` without `authUser` or `authAdmin`; [backend/controllers/reviewController.js:131](./backend/controllers/reviewController.js:131) changes review and appointment records. Any caller can delete reviews. | Add `authAdmin`; require and validate admin identity; add audit logging. | Low |
| Secrets and credentials committed in environment files | [backend/.env](./backend/.env), [backend/process.env/.env](./backend/process.env/.env), [frontend/.env](./frontend/.env), and [admin/.env](./admin/.env) contain connection strings, Cloudinary credentials or JWT secrets. | Rotate all exposed credentials, remove secrets from Git/history, add `.gitignore` rules and deployment-secret configuration. | Medium |
| Hardcoded credentials in scripts | [backend/seedJalnaCare.js:12](./backend/seedJalnaCare.js:12), [backend/seedJalnaCare.js:41](./backend/seedJalnaCare.js:41), [backend/seedJalnaCare.js:71](./backend/seedJalnaCare.js:71), [backend/seedJalnaCare.js:101](./backend/seedJalnaCare.js:101), [backend/seedJalnaCare.js:131](./backend/seedJalnaCare.js:131), and [backend/createDoctor.js:12](./backend/createDoctor.js:12) contain passwords. | Remove fixed passwords and require secure one-time environment secrets. | Low |
| Database service cannot start | [backend/config/mongodb.js:8](./backend/config/mongodb.js:8) selects `MONGODB_URI` or `MONGO_URI`; both configured env files point to a currently unresolvable Atlas SRV cluster. Runtime startup returned `querySrv ENOTFOUND`. | Replace with the current Atlas connection string, verify Atlas cluster status and IP/network access. | Low |
| MongoDB-backed write consistency not protected across slot and appointment operations | [backend/controllers/userController.js:221](./backend/controllers/userController.js:221) marks the slot, then [backend/controllers/userController.js:240](./backend/controllers/userController.js:240) saves the appointment and rolls back on error. A compensation failure can leave a permanent slot inconsistency. | Use a MongoDB transaction or a purpose-built atomic reservation/appointment state machine; add consistent appointment indexes. | High |

### P1 - High-priority functionality/security

| Issue | Evidence and impact | Recommended solution | Complexity |
|---|---|---|---|
| Patient and physiotherapist JWTs have no role or expiration | [backend/controllers/userController.js:84](./backend/controllers/userController.js:84), [backend/controllers/doctorController.js:148](./backend/controllers/doctorController.js:148), and [backend/controllers/authController.js:141](./backend/controllers/authController.js:141) sign tokens without `expiresIn`; role is absent. Stolen or persistent tokens remain valid indefinitely. | Sign role-specific short-lived access and optional refresh tokens; include `role`, `sub` and token type; enforce role in middleware. | Medium |
| Doctor auth accepts a patient token-shaped JWT | [backend/middleware/authDoctor.js:16](./backend/middleware/authDoctor.js:16) verifies only the shared secret and any `id`. It does not verify `role: 'doctor'` or that the ID belongs to a doctor. | Require a doctor role and validate a doctor document. | Low |
| Unprotected moderation reads | [backend/routes/moderationRoute.js:7](./backend/routes/moderationRoute.js:7) and [backend/routes/moderationRoute.js:8](./backend/routes/moderationRoute.js:8) expose pending and flagged reviews without `authAdmin`. | Apply `authAdmin` to both GET routes. | Low |
| Admin dashboard crash risk | [backend/controllers/adminController.js:173](./backend/controllers/adminController.js:173) uses `todaySlotDate`, but that variable is declared locally in `appointmentsAdmin` at [backend/controllers/adminController.js:37](./backend/controllers/adminController.js:37). The dashboard endpoint can throw `ReferenceError`. | Define today's date inside `adminDashboard` or build a date filter. | Low |
| Slot deletion ownership comparison is invalid | [backend/controllers/slotController.js:148](./backend/controllers/slotController.js:148) compares `slot.docId` (likely Object/string model value) to `docId` with strict inequality. Legitimate deletions may be rejected or ownership checks may behave inconsistently. | Compare normalized string IDs (`String(slot.docId) === String(docId)`) and validate ObjectIds. | Low |
| Past appointments can be booked | [backend/controllers/userController.js:167](./backend/controllers/userController.js:167) validates date format but not whether the date/time is before the current time. | Reject past dates and times using server timezone/date logic. | Low |
| Slots can be created in the past | [backend/controllers/slotController.js:15](./backend/controllers/slotController.js:15) and [backend/controllers/slotController.js:178](./backend/controllers/slotController.js:178) do not reject past dates or malformed times. | Validate date and time server-side and reject dates before today. | Low |
| Review eligibility is weaker than UI claims | [backend/controllers/userController.js:473](./backend/controllers/userController.js:473) accepts review if a matching appointment is merely paid or completed and does not require an appointment ID. This permits premature or cross-appointment review behavior. | Require the exact appointment ID and verify it belongs to the user, provider and is completed. | Medium |
| Public routes and no rate limiting | OTP, login, registration and reset endpoints have no rate limiting or brute-force protection; [backend/server.js](./backend/server.js) has no rate-limiter or account lockout middleware. | Add per-IP and per-account throttling, OTP attempt limits and account lockout/temporary delay. | Medium |
| No role boundary in admin web routes | [admin/src/App.jsx:16](./admin/src/App.jsx:16) displays the shared panel whenever either token exists; backend middleware blocks most unauthorized API calls, but UI routes are not role-isolated. | Separate admin and doctor route trees and enforce role claims. | Low |
| Unsafe profile upload handling | [backend/middleware/multer.js:3](./backend/middleware/multer.js:3) stores original filenames on disk and [backend/middleware/multer.js:11](./backend/middleware/multer.js:11) has no MIME or size limits. Registration has a type/size check after upload, reducing exposure but not preventing arbitrary files reaching disk. | Use memory or randomized temporary storage, MIME and magic-byte validation, size limits and upload cleanup. | Medium |
| API error responses leak implementation details | Several controllers return `error.message` directly, such as [backend/controllers/userController.js:89](./backend/controllers/userController.js:89), [backend/controllers/doctorController.js:128](./backend/controllers/doctorController.js:128), and [backend/controllers/reviewController.js:91](./backend/controllers/reviewController.js:91). | Log server-side only and return stable client-safe messages. | Low |
| DB failure does not prevent HTTP server startup | [backend/server.js:7](./backend/server.js:7) invokes `connectDB()` without awaiting it and still starts listening; APIs can fail while the server reports healthy. | Await database readiness or block startup/listen and expose health/readiness endpoints. | Medium |
| No duplicate registration handling | [backend/controllers/userController.js:45](./backend/controllers/userController.js:45) does not check existing email or phone before saving. MongoDB unique errors are returned as raw errors. | Explicitly normalize and check email/phone and return 409 conflict. | Low |
| OTP implementation has partial fallback mismatch | [backend/controllers/authController.js:78](./backend/controllers/authController.js:78) supports Twilio Verify or local OTP, but environment configuration differs between email and phone. | Define one verified provider policy and test email/phone delivery in all environments. | Medium |

### P2 - Necessary improvement

| Issue | Evidence and impact | Recommended solution | Complexity |
|---|---|---|---|
| Nearby search mutates data during search | [backend/controllers/doctorController.js:412](./backend/controllers/doctorController.js:412) calls `backfillDoctorGeoPoints()` before a geo query, updating records as a read operation. | Run geo backfill as an explicit migration/background task, not each search. | Medium |
| NPM vulnerabilities | Backend audit reported 26 production vulnerabilities: 5 critical, 14 high, 4 moderate, 3 low. Frontend and admin reported 6 production vulnerabilities each: 1 critical, 4 high, 1 moderate. | Obtain approval, upgrade direct and transitive dependencies and rebuild. | Medium |
| No automated tests | No `*.test.*` or `*.spec.*` files were found; no test scripts exist. | Add unit, integration and security test suites. | High |
| No Helmet security headers | [backend/server.js](./backend/server.js) does not set Helmet or common security headers. | Add Helmet and CSP appropriate to deployments. | Low |
| Client logs backend URL and errors | [frontend/src/context/AppContext.jsx:14](./frontend/src/context/AppContext.jsx:14), [admin/src/context/AdminContext.jsx:13](./admin/src/context/AdminContext.jsx:13), and multiple `console.log(error)` calls expose operational details in browser logs. | Remove debug logging and redact all errors. | Low |
| Uploaded files remain uncleaned | Multer disk storage writes files; only Cloudinary upload handlers use the path and do not consistently delete temporary files. | Delete temp files after Cloudinary upload or use memory/direct stream uploads. | Medium |
| CORS origins are too broad in deployed fallback | [backend/server.js:24](./backend/server.js:24) contains deployment-specific fallback domains. | Define strict environment-owned origin allowlists and remove stale preview URLs. | Low |
| Search implementation has a heavy `$geoNear` count | [backend/controllers/doctorController.js:412](./backend/controllers/doctorController.js:412) runs separate aggregate result/count queries. | Add indexes and cache/count selectively where appropriate. | Medium |
| Frontend bundles contain large images | Frontend build generated 426 KB JavaScript and several 400-700 KB image assets. | Optimize/compress images and implement lazy loading. | Medium |
| Admin appointments uses legacy date format inconsistently | [backend/controllers/adminController.js:37](./backend/controllers/adminController.js:37) and appointment booking use `d_m_y` and new ISO dates are also supported in frontend. | Normalize stored slot dates to ISO 8601. | Medium |
| Appointment review and moderation data can diverge | Reviews exist in both appointments and embedded doctor reviews. [backend/controllers/reviewController.js](./backend/controllers/reviewController.js) and [backend/controllers/userController.js:473](./backend/controllers/userController.js:473) update them inconsistently. | Use one review source or enforce transactional synchronization. | Medium |
| Missing security headers and audit logging | No admin or authentication audit trail is visible. | Add security event logs and an append-only or protected audit store. | Medium |

### P3 - Optional future enhancement

- Improve accessibility with automated contrast, keyboard and ARIA testing.
- Add route-level loading/skeleton consistency.
- Remove unused Razorpay/Stripe UI or complete one canonical payment flow.
- Replace placeholder asset and demo text with production-safe assets.
- Add end-to-end Playwright or browser automation.

## 5. Security Audit

### Password and authentication

- Passwords are bcrypt-hashed for patients, doctors and added doctors.
- Admin password is checked against environment variables.
- OTP values are hashed in the fallback path.
- Patient and doctor JWTs do not expire.
- JWT claims do not include explicit roles.
- No refresh-token rotation or session revocation is implemented.
- [backend/createDoctor.js:12](./backend/createDoctor.js:12) and seed scripts contain hardcoded passwords.

### Authorization

- Most patient routes use `authUser`.
- Most doctor routes use `authDoctor`.
- Admin routes use `authAdmin`.
- Review deletion and moderation GET routes are missing authorization.
- Doctor middleware does not validate `role: doctor`.
- Patient profile and cancellation functions use middleware-overridden `userId`, which limits direct IDOR for those routes.

### Injection and input validation

- MongoDB queries use Mongoose and some searches escape regex input; no direct SQL injection surface exists.
- Several search and create operations lack complete server-side validation.
- Raw `error.message` responses should be replaced with sanitized errors.
- No explicit XSS sanitizer is present, but React escaping and Mongoose fields reduce ordinary reflected/DOM XSS; review comments should still be length-limited and sanitized.

### CSRF

- CSRF is not a primary issue for bearer/localStorage API authentication, but the application does not have an explicit CSRF architecture for cookie-auth flows.
- CORS is explicitly configured rather than allowing all origins.

### Privacy and location

- Patient addresses and appointment history may contain private location and contact data.
- Profile/contact snapshots are stored in appointment documents.
- Public provider search correctly filters on verification status in the `$geoNear` filter.
- Demo providers are excluded from public search and booking.
- Public appointment and review payloads can include more provider snapshot fields than necessary; hardening is recommended.

### Vulnerability audit summary

The npm audit was run without changing manifests or lock files:

- Backend: 26 findings - 5 critical, 14 high, 4 moderate, 3 low.
- Frontend: 6 findings - 1 critical, 4 high, 1 moderate.
- Admin: 6 findings - 1 critical, 4 high, 1 moderate.

This is a code/dependency observation, not approval to upgrade dependencies.

## 6. Business Logic and Edge Cases

| Scenario | Status |
|---|---|
| Duplicate email/phone registration | Not robust: relies on database uniqueness/raw error handling |
| Invalid patient email/phone | Partially validated |
| Invalid doctor email/phone and address | Validated in registration controller |
| Incorrect login credentials | Implemented with generic messages |
| Expired authentication tokens | Patient/doctor JWT expiry not set; admin JWT expires after 8 hours |
| Location permission denied | Frontend has a user-facing fallback message |
| GPS unavailable | Frontend handles unsupported, timeout and unavailable states |
| No nearby providers | Backend and frontend handle empty result UI |
| Duplicate slot creation | Unique compound index exists |
| Concurrent booking | `findOneAndUpdate(...isBooked:false)` protects one slot, without a transaction across appointment creation |
| Past-date booking | **Not consistently prevented** |
| Unverified provider booking/search | Verified and demo filters exist in public list/search and appointment booking |
| Unauthorized appointment cancellation | Patient and doctor cancellation filters include ownership |
| Rejected/suspended provider | Public search requires verified status |
| Database unavailable | Server can listen before DB connection succeeds |
| Slow internet | Loading states exist in booking/search areas, but no retry/offline framework |
| Unexpected input | Some endpoints validate input; many do not |

## 7. Performance and UI Review

- Both frontend and admin pass production builds and lint.
- Frontend bundle is approximately 427 KB JavaScript before gzip and includes several large image assets.
- Admin bundle is approximately 307 KB JavaScript before gzip.
- Search uses a debounce for geolocation search.
- Nearby search performs separate result and count aggregation.
- Search can perform database writes through `backfillDoctorGeoPoints`.
- Loading and empty states exist for key provider/appointment workflows.
- The frontend uses context-wide provider state and could refetch doctor data after booking; this is a moderate optimization opportunity.
- No automated accessibility, keyboard or visual regression tests were found.

## 8. Missing Essential Features

| Feature | Status | Priority |
|---|---|---|
| Forgot-password flow | Backend OTP/reset implementation exists; UI delivery and runtime verification are partial | P1 |
| Email/mobile verification | OTP infrastructure exists; account verification state is not consistently enforced | P1 |
| Physiotherapist qualification verification | License number/status fields exist, but document upload, secure storage and verification evidence workflow are missing | P1 |
| Physiotherapist slot management | Exists with create, weekly, list and delete operations | Already exists |
| Double-booking prevention | Conditional slot update exists, but full transaction/unique appointment protection is missing | P1 |
| Appointment notifications | No reliable notification model/service workflow found | P1 |
| Appointment history | Implemented in patient UI/history route | Already exists |
| Privacy policy and consent | No dedicated privacy/consent implementation found | P1 |
| Terms and conditions | No dedicated terms implementation found | P1 |
| Account deletion/data management | Not implemented | P1 |
| Admin activity/security audit logs | Not implemented | P1 |
| Database backup/recovery | No application-level backup or recovery procedure in repository | P1 |
| User support/complaint reporting | Not implemented | P2 |

## 9. Testing Results and Limitations

### Verified

- Frontend lint passed.
- Admin lint passed.
- Frontend production build passed.
- Admin production build passed.
- Backend syntax/build check passed.
- MongoDB startup failure reproduced: SRV DNS `ENOTFOUND`.
- npm audit results reproduced for frontend, admin and backend.

### Code-reviewed, not runtime-verified

- Authentication and authorization behavior.
- Appointment booking/cancellation.
- Review submission/moderation.
- Provider verification.
- 15 km geolocation search.
- OTP delivery and reset flows.
- Deployment behavior.
- Concurrent bookings.
- Database consistency.
- Mobile/tablet/desktop visuals.

### Not verified

- Browser-based user flows.
- Real MongoDB CRUD operations.
- Payment provider callbacks.
- SMS/email delivery.
- Production CORS behavior.
- Concurrent appointment load.
- Real location data.
- Production backup/recovery.

No tests, browser automation or seed/test databases were used to create or modify production data.

## 10. Priority-wise Implementation Roadmap

### Immediate - P0

1. Rotate all exposed database, JWT, Cloudinary and admin credentials.
2. Add admin authorization to review deletion and moderation reads.
3. Restore and verify a valid MongoDB Atlas cluster/connection string.
4. Protect slot and appointment consistency with transactions or an atomic state model.

### Next - P1

1. Add short-lived role-specific JWTs and role claims.
2. Add rate limiting, brute-force protection and OTP constraints.
3. Prevent past appointment/slot times.
4. Fix admin dashboard date bug.
5. Fix slot ownership comparison.
6. Harden review eligibility and add review audit/moderation.
7. Add database startup readiness.
8. Implement qualification document verification and consent/privacy flows.
9. Implement account deletion and audit logs.

### Before production release - P2

1. Upgrade vulnerable dependencies after compatibility approval.
2. Add integration, concurrency and authorization tests.
3. Harden Multer uploads and temporary-file cleanup.
4. Add Helmet/security headers and stricter environment-origin configuration.
5. Remove database writes from geo search.
6. Optimize bundles and large images.
7. Define backup and restore procedures.

### Optional - P3

1. Accessibility audit and fixes.
2. Browser E2E test suite.
3. UI loading/empty-state consistency.
4. Remove unused payment/demo code or complete a canonical payment flow.

## 11. Recommended Verification Before Fix Approval

After fixes are approved and implemented, run:

- Unit and integration tests for all role middleware and controllers.
- MongoDB transaction tests with concurrent booking.
- Browser tests for patient, doctor and admin workflows.
- Dependency audit and production builds.
- Secret scanning and environment audit.
- 15 km geo search tests with known coordinates.
- Mobile, tablet and desktop responsive tests.
- Password reset/email/SMS provider tests.

## 12. Static Audit Completion and Live-Database Limitation

**Audit date:** 2026-12-13

### Verified without a live database

- Backend: 4 role-middleware tests pass.
- Frontend: production build passes.
- Frontend: ESLint passes.
- Admin: production build passes.
- Admin: ESLint passes.
- Backend project source syntax checks pass.
- Dependency audit identifies backend 26 findings (5 critical, 14 high) and frontend 6 findings (1 critical, 4 high).

### Implemented but runtime verification pending

- MongoDB connection.
- Patient and physiotherapist registration/login.
- Profile CRUD.
- Slot CRUD and booking.
- Concurrent booking and transaction safety.
- Geospatial discovery.
- Payment integration.
- OTP delivery/reset.
- Appointment completion/cancellation.
- Review persistence and moderation.
- Admin dashboard statistics.

### Blocking live-verification issue

Database credentials were intentionally not configured. The application must not be started against production data or any fallback database. A synthetic isolated test database is required for runtime verification.

### Updated feature status

| Feature | Status |
|---|---|
| Patient email/password auth | Implemented but runtime verification pending |
| OTP login/reset | Partially implemented; provider configuration pending |
| Doctor registration/login | Implemented but runtime verification pending |
| Doctor profile | Implemented but runtime verification pending |
| Admin dashboard | Implemented but dashboard date bug fixed; runtime pending |
| Provider verification | Implemented but runtime pending |
| Nearby 15 km search | Implemented but database/geospatial runtime pending |
| Home appointment booking | Partially implemented; service-area and lifecycle gaps remain |
| Slot double-booking protection | Conditional atomic slot update exists, but transaction/race verification pending |
| Cancellation | Implemented but runtime pending |
| Reviews | Implemented but exact lifecycle verification pending |
| Notifications | Missing dedicated in-app/backend notification workflow |
| Rescheduling | Missing |
| Home visit status lifecycle | Missing |
| Family bookings | Missing |
| Saved addresses | Missing |
| Medical records | Missing |
| Account deletion | Missing |
| Privacy/terms | Missing |
| Audit logs | Missing |
