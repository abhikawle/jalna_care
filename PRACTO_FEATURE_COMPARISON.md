# Practo-Inspired Feature Comparison

**Date:** 2026-12-13
**Scope:** static code comparison only
**Reference:** publicly described Practo ecosystem requirements supplied in the project brief

## Comparison Table

| Feature | Reference platform | SmartCare status | Working status | Missing or broken requirements | Priority |
|---|---|---|---|---|---|
| Physiotherapist discovery | Practo-style search | Implemented | Implemented but runtime verification pending | Service-area validation, language filter, full price/availability sorting | P0 |
| Nearby 15 km discovery | SmartCare-specific | Implemented | Implemented but runtime pending | Accurate patient/provider GIS data; backfill currently occurs during search | P0 |
| Physiotherapist profiles | Practo/Practo Pro | Partially implemented | Implemented but runtime pending | Qualifications, languages, treatment catalogue, service locations, professional evidence | P0 |
| Professional verification | Practo Pro | Partially implemented | Implemented but runtime pending | Document upload/retention, secure review, suspension workflow, evidence audit | P0 |
| Home visit booking | SmartCare core | Partially implemented | Implemented but runtime pending | Family member, health concern, landmark, instructions, address service-area check, duration, confirmation | P0 |
| Appointment confirmation | Practo-style booking | Partially implemented | Implemented but runtime pending | No controlled confirmation/rejection lifecycle | P0 |
| Cancellation | Practo-style booking | Implemented | Implemented but runtime pending | Rescheduling and policy handling are missing | P0 |
| Rescheduling | Practo-style booking | Missing | Missing | No reschedule API/UI | P0 |
| Duplicate booking prevention | Core booking | Partially implemented | Implemented but runtime pending | Conditional slot update needs transaction/race test | P0 |
| Home visit status lifecycle | SmartCare core | Missing | Missing | Requested/Confirmed/On Way/Arrived/In Progress/Completed/Rejected/No-show/Expired states | P0 |
| Appointment notifications | Practo ecosystem | Missing | Missing | Confirmation, reminder, cancellation and status notification workflow | P0 |
| Patient registration/login | Practo patient app | Partially implemented | Implemented but runtime pending | Mobile verification, account lifecycle, family profiles | P0 |
| Password reset | Practo patient app | Partially implemented | Implemented but runtime pending | End-to-end delivery and UI coverage pending | P1 |
| Saved addresses/family profiles | Practo ecosystem | Missing | Missing | Address model, family-member model and consent | P1 |
| Patient appointment history | Practo ecosystem | Implemented | Implemented but runtime pending | Treatment/follow-up and downloadable history missing | P0/P1 |
| Treatment history/records | Practo ecosystem | Missing | Missing | Secure assessment, plan and progress models | P1 |
| Medical report upload | Practo/Practo Plus | Missing | Missing | Private storage, MIME validation, access logs and consent | P1 |
| Family booking | Practo ecosystem | Missing | Missing | Family identity and relationship linkage | P1 |
| Ratings/reviews | Practo ecosystem | Partially implemented | Implemented but runtime pending | Exact appointment-only enforcement, moderation, duplicate protection | P1 |
| Professional earnings | Practo Ray | Missing | Missing | Earnings, settlements and revenue reports | P1 |
| Recurring/follow-up appointments | Healthcare workflow | Missing | Missing | Recurrence model, follow-up links and package tracking | P1 |
| Physiotherapy packages | SmartCare expansion | Missing | Missing | Session packages, usage and renewal | P1 |
| Basic payment recording | Payment module | Partially implemented | Implemented but runtime pending | Refund, reconciliation, invoice and settlement gaps | P1 |
| Doctor discovery/booking | Practo | Missing | Missing | Secondary future module | P2 |
| Clinic/hospital directory | Practo | Missing | Missing | Secondary future module | P2 |
| Online consultation | Practo Consult | UI field exists for video mode | Partially implemented | No secure communication/video service | P2 |
| Digital prescriptions | Practo Ray | Missing | Missing | Scope restrictions and authorized professional workflow | P2 |
| Healthcare articles | Practo ecosystem | Missing | Missing | Content authoring and professional review | P2 |
| Pharmacy | Practo ecosystem | Missing | Missing | Licensing, prescription controls and operations | P3 |
| Laboratory tests | Practo ecosystem | Missing | Missing | Laboratory registration and report lifecycle | P3 |
| Membership packages | Practo ecosystem | Missing | Missing | Billing and entitlement tracking | P3 |
| Hospital/surgery discovery | Practo ecosystem | Missing | Missing | Partnership and facility verification | P3 |

## Evidence from Existing Code

- Patient routes: [backend/routes/userRoute.js](./backend/routes/userRoute.js:7)
- Physiotherapist routes: [backend/routes/doctorRoute.js](./backend/routes/doctorRoute.js:8)
- Admin routes: [backend/routes/adminRoute.js](./backend/routes/adminRoute.js:8)
- Patient routes: [frontend/src/App.jsx](./frontend/src/App.jsx:29)
- Admin/doctor routes: [admin/src/App.jsx](./admin/src/App.jsx:16)
- Appointment model: [backend/models/appointmentModel.js](./backend/models/appointmentModel.js:3)
- Slot model: [backend/models/slotModel.js](./backend/models/slotModel.js:3)
- Provider verification fields: [backend/models/doctorModel.js](./backend/models/doctorModel.js:14)

## Phase 3 Comparison Update

| Additional requirement | Status | Runtime verification |
|---|---|---|
| Saved addresses | Implemented | MongoDB ownership and historical snapshots pending |
| Family profiles | Implemented | Minor consent and authorization pending |
| Complete patient dashboard | Improved | Live appointment aggregation pending |
| Languages and availability discovery | Implemented | Database/provider seed verification pending |
| Favorite and recently viewed providers | Implemented | MongoDB persistence pending |
| Review report and professional response | Implemented | Real review/moderation flow pending |
| Privacy and consent pages | Implemented | Legal review required |
| Personal data export | Implemented | Authorization and export completeness pending |
| Account deletion request | Implemented | Controlled approval/anonymization workflow pending |
| Support tickets | Implemented | Database ownership/admin workflow pending |
| Backup/recovery preparation | Implemented | Atlas execution and restore drill pending |

## P1-P3 Source Comparison Update

| Feature | Status | Working status | Blocker |
|---|---|---|---|
| Treatment plans/progress/exercises | Source implemented | Runtime verification pending | MongoDB |
| Recurring/follow-up appointments | Source implemented | Runtime verification pending | MongoDB and slot concurrency |
| Physiotherapy packages | Source implemented | Runtime verification pending | MongoDB/payment policy |
| Secure appointment messaging | Source implemented | Runtime verification pending | MongoDB |
| Professional earnings | Source implemented | Runtime verification pending | Paid appointment data |
| Audit logs | Source implemented | Runtime verification pending | MongoDB |
| Doctor/clinic/hospital directory | Source models/API | Not activated | Verification/licensing data |
| Online consultations | Source models/API | Not activated | Video/SMS/payment credentials |
| Digital prescriptions | Draft only | Not activateable | Professional authorization/legal review |
| Laboratories | Source models/API | Not activated | Registry/licensing/partnership |
| Pharmacies | Source models/API | Not activated | Pharmacy license/prescription controls |
| Memberships | Source models/API | Not activated | Billing and refund policy |
| Hospital/surgery discovery | Source directory model/API | Not activated | Facility verification/partnership |
| Health content | Source model/API | Draft only | Qualified professional review |

## Final P1-P3 Activation Status

| Feature | Source status | Activation blocker |
|---|---|---|
| Clinic appointment | Source implemented | Verified professional/facility and booking runtime |
| Laboratory booking | Source implemented | Laboratory verification and reporting storage |
| Pharmacy order | Source implemented | Licensing, prescription review and payment |
| Membership purchase | Source implemented | Billing/refund policy and activation |
| Hospital/surgery directory | Source implemented | Facility verification and partnership |
| Invoice/reconciliation | Source implemented | Live payment gateway and reconciliation |

## Highest-Priority Gaps

1. Controlled appointment lifecycle and validated status transitions.
2. Rescheduling and overlapping-slot prevention.
3. Service-area validation for home visits.
4. Confirmation/cancellation notification system.
5. Secure document upload and document access.
6. Family addresses and consent.
7. Database transaction/race testing.
