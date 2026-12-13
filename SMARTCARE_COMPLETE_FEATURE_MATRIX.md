# SmartCare Complete Feature Matrix

| Feature | Frontend | Backend | Admin | Security | Runtime |
|---|---|---|---|---|---|
| Patient registration/login | Integrated | Integrated | - | Role/JWT | Database pending |
| Physiotherapist registration/login | Integrated | Integrated | Integrated | Role/JWT | Database pending |
| Provider verification | Integrated | Integrated | Integrated | Admin auth | Database pending |
| Home booking | Integrated | Integrated | Integrated | Role/ownership | Concurrency pending |
| 15 km search | Integrated | Integrated | - | Approved-provider filter | GIS pending |
| Rescheduling | Integrated | Integrated | Integrated | Ownership/state | Database pending |
| Arrival OTP | Integrated | Integrated | Integrated | Hash/expiry/attempt limit | Delivery pending |
| Saved addresses/family | Integrated | Integrated | - | User ownership | Database pending |
| Treatment records | Partial UI | Integrated | Integrated | Doctor/patient ownership | Database pending |
| Recurring appointments | Integrated | Integrated | - | Ownership | Database pending |
| Packages | Integrated | Integrated | Integrated | Doctor/patient ownership | Payment pending |
| Messaging | Source API | Integrated | - | Appointment ownership | Database pending |
| Notifications | Integrated | Integrated | Integrated | Recipient ownership/dedupe | Delivery pending |
| Reviews | Integrated | Integrated | Integrated | Completed appointment only | Database pending |
| Private documents | Integrated | Integrated | Integrated | Signed/private storage | Storage pending |
| Support tickets | Integrated | Integrated | Integrated | Owner/admin only | Database pending |
| Data export/deletion | Integrated | Integrated | - | Patient auth | Retention pending |
| Billing/invoices | Partial UI | Integrated | Integrated | Admin-only reconciliation | Payment pending |
| Doctor/clinic | Limited UI | Integrated | Source admin | Verification | External data pending |
| Online consultation | Not activated | Source | Source | Authorization | External provider pending |
| Laboratory | Limited UI | Integrated | Source admin | Verification | Partnership pending |
| Pharmacy | Limited UI | Integrated | Source admin | License/approval | Pharmacy pending |
| Membership | Limited UI | Integrated | Source admin | Verification | Billing pending |
| Hospital/surgery | Limited UI | Integrated | Source admin | Verification | Data pending |
| Healthcare content | Source | Integrated | Source moderation | Medical review | Review pending |
