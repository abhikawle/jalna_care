# SmartCare Jalna Home Physiotherapy Booking Readiness

**Date:** 2026-12-13
**Verdict:** **Not launch-ready; core implementation exists but runtime verification and lifecycle gaps remain.**

## Readiness Matrix

| Requirement | Status | Evidence | Required API/database changes |
|---|---|---|---|
| Patient home address entry | Partially implemented | Appointment form supports address fields [frontend/src/pages/Appointment.jsx](./frontend/src/pages/Appointment.jsx:21) | Add saved addresses/family member models and service-area validation |
| Automatic GPS detection | Implemented | Browser geolocation is implemented [frontend/src/pages/Doctors.jsx](./frontend/src/pages/Doctors.jsx:66) | Runtime/browser test pending |
| Manual district/taluka | Implemented | Location hierarchy and form filters exist [backend/routes/locationRoute.js](./backend/routes/locationRoute.js:6) | Database hierarchy verification pending |
| Nearby 15 km search | Implemented but runtime pending | `$geoNear` maxDistance 15,000 metres [backend/controllers/doctorController.js](./backend/controllers/doctorController.js:412) | 2dsphere index and isolated geo test |
| Provider service radius | Partially implemented | `serviceRadius` is stored [backend/models/doctorModel.js](./backend/models/doctorModel.js:37) | Search currently uses fixed 15 km rather than provider radius |
| Verified provider discovery | Implemented | Verified and demo filters exist [backend/controllers/doctorController.js](./backend/controllers/doctorController.js:231) | Runtime pending |
| Home visit charge | Partially implemented | `homeVisitFee` is stored and included in appointment amount [backend/controllers/userController.js](./backend/controllers/userController.js:182) | Travel charge, transparent breakdown and invoice fields |
| Date/time selection | Implemented | Appointment UI selects date/time [frontend/src/pages/Appointment.jsx](./frontend/src/pages/Appointment.jsx:20) | Add timezone and past-time enforcement |
| Availability management | Implemented | Slot creation/deletion APIs exist [backend/routes/slotRoute.js](./backend/routes/slotRoute.js:8) | Runtime pending |
| Duplicate/concurrent booking | Risk/partial | Atomic `findOneAndUpdate` exists [backend/controllers/userController.js](./backend/controllers/userController.js:224) | Transaction, unique reservation and concurrency test required |
| Appointment confirmation | Missing lifecycle | Appointment only stores review/payment/completion booleans [backend/models/appointmentModel.js](./backend/models/appointmentModel.js:3) | Add lifecycle/status, timestamps and transition audit |
| Cancellation | Implemented | Patient/doctor/admin cancellation APIs exist [backend/routes/userRoute.js](./backend/routes/userRoute.js:14) | Runtime and cancellation policy pending |
| Rescheduling | Missing | No reschedule route/controller | Add slot-aware reschedule and validation |
| On-the-way/arrived/in-progress | Missing | No status fields or transitions | Add controlled status model/API |
| Completion | Implemented | Doctor completion endpoint exists [backend/routes/doctorRoute.js](./backend/routes/doctorRoute.js:15) | Runtime and invalid-transition validation pending |
| Patient feedback | Partially implemented | Review APIs exist [backend/routes/reviewRoute.js](./backend/routes/reviewRoute.js:9) | Appointment-only exact validation and moderation |
| Follow-up appointments | Missing | No follow-up link/model | Add follow-up/recurrence records |
| Recurring sessions | Missing | No recurrence workflow | Add recurrence schedule and package model |
| Safety reporting | Missing | No complaint/safety model/API | Add patient/doctor safety reporting |
| Consent | Missing | No consent records | Add consent/privacy data model |
| Emergency communication | Missing | No emergency disclaimer or emergency contact workflow | Add UI policy and safety notice |

## Concurrency Assessment

The current booking flow performs a conditional slot update:

```text
findOneAndUpdate({ isBooked: false }, { isBooked: true, bookedBy: userId })
```

This is a database-level conditional update and is stronger than application-only validation. However, it is not a transaction across slot and appointment creation. If appointment creation fails after reservation, compensation is attempted. If compensation itself fails or concurrent processes observe inconsistent state, double-record or orphaned-slot risk remains.

**Required later verification:** isolated MongoDB test database, two simultaneous requests for one slot, rollback test, cancellation race test and appointment/slot consistency test.

## P0 Readiness Gaps

1. Add unique appointment reservation/transaction.
2. Add service-area validation.
3. Add valid lifecycle transitions.
4. Add confirmation and cancellation notifications.
5. Add privacy and consent.
6. Add rescheduling.
7. Add booking address/visit instructions.
8. Add family member and follow-up support.
9. Add safety/reporting features.
10. Complete live database testing.
