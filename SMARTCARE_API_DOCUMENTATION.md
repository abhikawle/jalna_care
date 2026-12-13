# SmartCare API Documentation

All authenticated APIs use JWT headers:

- Patient: `token`
- Doctor: `dToken`
- Admin: `aToken`

## Core APIs

- `POST /api/user/register`
- `POST /api/user/login`
- `GET /api/user/get-profile`
- `POST /api/user/update-profile`
- `POST /api/user/book-appointment`
- `POST /api/user/reschedule-appointment`
- `POST /api/user/cancel-appointment`
- `POST /api/doctor/register`
- `POST /api/doctor/login`
- `POST /api/doctor/update-status`
- `POST /api/slot/create-slots`
- `POST /api/slot/create-weekly`
- `POST /api/slot/available`
- `POST /api/admin/login`
- `POST /api/admin/update-status`
- `POST /api/admin/verify-provider`

## Patient Management

- `GET /api/patient/addresses`
- `POST /api/patient/addresses/add|update|delete`
- `GET /api/patient/family`
- `POST /api/patient/family/save|delete`
- `POST /api/patient/consent`
- `POST /api/patient/export`
- `POST /api/patient/deletion-request`
- `POST /api/patient/favorite-doctor`
- `POST /api/patient/recent-doctor`

## Safety and Notifications

- `GET/POST /api/notifications/:role*`
- `POST /api/safety/patient`
- `POST /api/safety/doctor`
- `GET/POST /api/safety/admin*`
- `POST /api/appointment-safety/doctor/generate-arrival-otp`
- `POST /api/appointment-safety/patient/verify-arrival-otp`

## Professional Care

- `POST /api/treatment/doctor/create`
- `GET /api/treatment/doctor/list`
- `GET /api/treatment/patient/list`
- `POST /api/p1/recurring/create`
- `POST /api/p1/packages/create`
- `POST /api/p1/packages/purchase`
- `POST /api/p1/messages/*`

## Support and Audit

- `POST /api/support/create`
- `GET /api/support/mine`
- `GET /api/support/admin/all`
- `POST /api/support/admin/update`
- `GET /api/audit/logs`

## Disabled Expansion APIs

Routes under `/api/expansion/*` and `/api/billing/*` return 503 until explicit environment flags and required integrations are configured.
