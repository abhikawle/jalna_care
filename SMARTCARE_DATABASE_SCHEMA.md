# SmartCare Database Schema

## Core Collections

- `users`
- `doctors`
- `appointments`
- `slots`
- `otps`
- `districts`
- `talukas`

## Added Collections

- `professionalDocuments`
- `notifications`
- `safetyReports`
- `supportTickets`
- `reviewReports`
- `treatmentRecords`
- `recurringAppointments`
- `physiotherapyPackages`
- `packagePurchases`
- `conversationMessages`
- `billingRecords`
- `auditLogs`
- `healthcareProfessionals`
- `onlineConsultations`
- `digitalPrescriptions`
- `laboratories`
- `laboratoryBookings`
- `pharmacies`
- `pharmacyOrders`
- `healthcareMemberships`
- `membershipPurchases`
- `hospitalFacilities`
- `healthcareContent`

## Core Relationships

- User 1-to-many appointments.
- Doctor 1-to-many appointments/slots/treatment records.
- Appointment 1-to-zero/one review.
- Patient subdocuments for addresses/family/consents.
- Doctor review array and appointment review snapshots.
- Support and safety reports link to patient/doctor/appointment IDs.

## Pending Migration

- Normalize legacy doctor verification statuses.
- Backfill active flags.
- Normalize legacy appointment slot dates.
- Add 2dsphere provider location index.
- Add appointment overlap/slot indexes.
- Add support and notification indexes.
- Add unique sparse notification dedupe index.
