# PhysioCare Maharashtra

PhysioCare Maharashtra is a physiotherapy discovery and appointment platform designed to help patients connect with trusted providers across Maharashtra. The project keeps the working MERN architecture while serving patients and physiotherapists across the state.

## 🛠️ Tech Stack

- Frontend: React.js
- Backend: Node.js, Express.js
- Database: MongoDB
- Payments: Stripe and Razorpay (optional for MVP setup)
- Authentication: JWT

## 🔑 Product Focus

PhysioCare Maharashtra helps people find and book appointments across these categories:

- Orthopedic Physiotherapy
- Sports Physiotherapy
- Neurological Physiotherapy
- Pediatric Physiotherapy
- Geriatric Physiotherapy
- Women's Health Physiotherapy
- Cardio Pulmonary Physiotherapy
- Home Visit Physiotherapy

## 🏠 Maharashtra-wide Homepage

The app provides physiotherapy discovery and appointment booking across Maharashtra. The homepage highlights:

- trusted physiotherapists across Maharashtra
- physiotherapy categories
- provider discovery
- easy appointment booking
- clinic and healthcare provider visibility

## Patient discovery and booking

- Signed-in patients use a shared responsive dashboard shell with patient-only navigation, account menu, language selector, appointment summaries, quick actions, and nearby-provider search. Public landing pages remain signed out of this shell.
- Patient navigation reuses the existing discovery and booking pages for **Find Physiotherapists**, **Nearby Physiotherapists**, **Book Appointment**, **Home Visit**, **My Appointments**, and **Appointment History**. Provider selection leads to the existing profile, published-slot, and booking flow.
- Settings reuse the profile-preferences API and existing phone OTP password-reset endpoints. OTP delivery still depends on backend SMS configuration. The notifications page shows an empty state because no patient notifications API is currently available; pending-request counts are not inferred from payment status.
- Patients can search by the existing Maharashtra district/taluka hierarchy, specialization, and visit mode, or request a one-time browser location lookup. Location is requested only after the patient selects **Find Near Me**; it is not continuously tracked or saved.
- Nearby provider results use the authenticated `POST /api/doctor/search` API and are limited to verified, approved providers within 15 km. Results without registered GeoJSON coordinates are omitted from live-location searches.
- Appointment times come from slots published in the doctor dashboard. A slot is reserved atomically when a patient books, so a stale or already reserved time is rejected rather than presented as a successful booking.
- The doctor model already defines a GeoJSON `Point` and a `2dsphere` index. Existing latitude/longitude records are backfilled to GeoJSON when a nearby search runs.

## 🌐 Project Setup

1. Clone the repository
   ```bash
   git clone <repository-url>
   cd physiocare-maharashtra
   ```

2. Install dependencies from the repository root
   ```bash
   npm --prefix frontend install
   npm --prefix admin install
   npm --prefix backend install
   ```

3. Add environment variables
   - Copy backend/.env.example to backend/.env
   - Add your actual local configuration values

4. Run each application in a separate terminal, starting from the repository root
   ```bash
   cd backend
   npm start
   ```
   ```bash
   cd frontend
   npm run dev
   ```
   ```bash
   cd admin
   npm run dev
   ```

   Set `VITE_BACKEND_URL` in both frontend apps to the backend origin (for local development, `http://localhost:4005`).

## 📦 Project Structure

```plaintext
physiocare-maharashtra/
├── frontend/       # Patient frontend
├── admin/          # Admin dashboard
├── backend/        # Express API + MongoDB logic
├── README.md
├── .gitignore
└── package-lock.json
```

## 🤝 Notes

This project retains its existing appointment workflow and MERN architecture under the PhysioCare Maharashtra brand.

---
