# SmartCare Jalna Development Roadmap

**Date:** 2026-12-13
**Basis:** static audit and isolated testability

## P0 – Secure and Reliable Home Physiotherapy Booking

| Priority | Work item | Status | Evidence | Complexity |
|---|---|---|---:|---|
| P0 | Restore isolated MongoDB test environment | Required | No live database credentials configured | Medium |
| P0 | Add transactional slot reservation | Missing/live verification | [backend/controllers/userController.js](./backend/controllers/userController.js:224) | High |
| P0 | Unique overlapping booking protection | Partially implemented | Slot compound index exists [backend/models/slotModel.js](./backend/models/slotModel.js:18) | Medium |
| P0 | Service-area validation | Missing | `serviceRadius` exists but is not enforced | Medium |
| P0 | Controlled appointment lifecycle | Missing | `cancelled/isCompleted` booleans only [backend/models/appointmentModel.js](./backend/models/appointmentModel.js:3) | High |
| P0 | Rescheduling | Missing | No route/model support | Medium |
| P0 | Confirmation/cancellation notifications | Missing | No notification model/service | Medium |
| P0 | Address, landmark and instructions | Partially implemented | Basic address object exists [backend/models/appointmentModel.js](./backend/models/appointmentModel.js:7) | Medium |
| P0 | Provider qualification documents | Missing secure workflow | Only license text field exists [backend/models/doctorModel.js](./backend/models/doctorModel.js:22) | High |
| P0 | Medical/safety privacy | Missing | No consent, safety or audit models | High |
| P0 | Account deletion and data export | Missing | No route/model workflow | High |
| P0 | Database backups and recovery | Missing | No repository procedure | Medium |
| P0 | End-to-end and concurrency test suite | Missing | No test framework beyond 4 middleware tests | High |

## P1 – Complete Professional Physiotherapy Platform

- Family member profiles and saved addresses.
- Follow-ups and recurring appointments.
- Session/treatment packages.
- Secure text communication.
- Physiotherapy assessment notes and treatment plans.
- Progress reports and exercise plans.
- Medical document upload with private storage.
- Payment and invoice reconciliation.
- Earnings and settlements.
- Review moderation improvements.
- Push/email/SMS notification preferences.
- Support tickets and complaint management.
- Audit/security event logging.

## P2 – Doctor Booking, Clinic Booking and Online Consultation

- Doctor registration and verification.
- Clinic/hospital directory.
- Doctor and clinic appointment calendars.
- Receptionist role and least-privilege permissions.
- Secure video consultation integration.
- Authorized digital prescriptions.
- Appointment medical records.
- Refund and settlement workflow.

## P3 – Remaining Healthcare Ecosystem

- Laboratory tests and home sample collection.
- Pharmacy/licensed medicine ordering.
- Healthcare memberships.
- Hospital and surgery discovery.
- Advanced business analytics.
- Optional moderated content and health Q&A.

## Recommended Implementation Sequence

1. Synthetic database and test environment.
2. Fix remaining P0 authorization and consistency risks.
3. Implement transaction-safe booking and service-area validation.
4. Implement appointment lifecycle and rescheduling.
5. Implement notifications and consent.
6. Implement qualification document verification and privacy.
7. Add P0 regression, concurrency and end-to-end tests.
8. Add P1 professional workflow.
9. Add P2 services only after P0 is runtime-verified.
10. Add P3 only after operational/legal review.

## External Services Still Required

| Service | Purpose | Required for |
|---|---|---|
| MongoDB Atlas or managed MongoDB | Database | All runtime workflows |
| SMTP or transactional email | Notifications/reset | P0/P1 |
| Twilio Verify/SMS or approved equivalent | OTP/SMS | P0/P1 |
| Firebase/Push or approved provider | Push notifications | P1 |
| Cloudinary or private object storage | Profile/document storage | P0/P1 |
| Razorpay/Stripe sandbox | Payment verification | P1 |
| Video service | Online consultation | P2 |
| Monitoring/logging service | Audit and failure detection | P0/P1 |

## Phase 2 and Phase 3 Source Status

Completed source implementation:

- Professional verification state machine and secure document metadata.
- Home visit safety, arrival OTP, safety reports and notifications.
- Saved address and family-member models and ownership APIs.
- Consent history and personal data export/deletion request APIs.
- Support-ticket creation and restricted admin management.
- Favorite/recent physiotherapist APIs.
- Language, availability and gender discovery filters.
- Privacy, support, address/family and account settings UI.
- MongoDB backup and restore preparation scripts.

Runtime verification remains required for:

- MongoDB-backed CRUD and ownership.
- Private Cloudinary document storage.
- OTP delivery and reuse.
- Support and safety workflows.
- Export/deletion/anonymization policies.
- Concurrency and booking consistency.

Major dependency upgrades remain separately approved work.

## Phase 4/P1-P3 Source Status

Source implementation now includes:

- Treatment records, plans, progress and exercise records.
- Follow-up and recurring appointment models/APIs.
- Physiotherapy packages and package purchase records.
- Earnings summary API.
- Appointment-scoped patient/doctor messages.
- Admin audit-log API/UI.
- Doctor/clinic/hospital discovery models.
- Online consultation and digital-prescription draft models.
- Laboratory, pharmacy, membership and health-content source modules.

Blocked from runtime verification:

- MongoDB persistence and integration.
- External email/SMS/push delivery.
- Payment gateway sandbox/reconciliation.
- Cloudinary private document runtime.
- Regulatory/lawyer approval of prescriptions, pharmacy, privacy and content.

## Final P1-P3 Source Extension

Source workflows added for:

- Clinic appointments.
- Laboratory bookings.
- Pharmacy orders with licensed-review requirements.
- Membership purchases.
- Hospital and surgery-centre facilities.
- Invoice and reconciliation records.

Activation remains blocked for:

- Live payment gateways.
- Licensed pharmacy operations.
- Laboratory partnerships and report storage.
- Video/online consultation credentials.
- Digital prescription professional authorization.
- Advanced analytics and production reporting.

## Approval Gate

No implementation has been performed in this audit. Database configuration and live testing remain deferred. The next work must begin only after approval and must start with P0 transaction-safe home physiotherapy booking.
