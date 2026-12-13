# SmartCare Jalna Deployment Verification Report

**Date:** 2026-12-13
**Branch:** `deployment/preview-2026-12-13`
**Implementation commit:** `b1f2f635edd34cb1eef8058223a39c225352a5e2`
**Latest report commit:** `6f36690`
**Base branch:** `main`
**Remote:** `origin/https://github.com/abhikawle/jalna_care.git`

## Repository State

- Repository default/production branch discovered: `main`.
- No additional remote branch existed before the preview branch was created.
- Preview branch was created from `main` and pushed to GitHub.
- The preview branch contains `main` history.
- The working tree retains two uncommitted/untracked items outside the implementation commit:
  - `.github/` assessment artifacts.
  - `admin/src/assets/localStorage.clear();` unrelated accidental file.
- No local `.env` file or private-key file is tracked.
- No committed MongoDB URI, JWT secret, Cloudinary secret, Razorpay secret or Stripe secret was found in source scanning.

## Deployment Branch

```text
deployment/preview-2026-12-13
```

Pull request URL:

```text
https://github.com/abhikawle/jalna_care/pull/new/deployment/preview-2026-12-13
```

## Vercel Status

GitHub commit statuses report success for two existing Vercel project checks:

- `Vercel - jalna-care-k1oo`
- `Vercel - jalna-care`

The existing public patient URL responds successfully:

```text
https://jalna-care.vercel.app/
```

The old preview/alias URL:

```text
https://jalna-care-if96tq817-abhikawles-projects.vercel.app/
```

Latest commit status also reports success for both existing Vercel project checks:

- `Vercel - jalna-care-k1oo`
- `Vercel - jalna-care`

currently returns `DEPLOYMENT_NOT_FOUND`.

No Vercel CLI or Vercel credential is available locally, so project aliases, build settings and environment values could not be changed or introspected through dashboard APIs.

## Render Status

Existing backend root:

```text
https://jalna-care-1.onrender.com/
```

Responds with `API Working`.

The existing `/health` endpoint is not available on the currently deployed backend: the request returned 404. This means the existing Render deployment is still running older code or does not expose the new health route.

No Render CLI or credential is available locally. No service settings or environment values were changed.

## Configuration Files in Repository

- Patient Vercel rewrite: `frontend/vercel.json`
- Admin Vercel rewrite: `admin/vercel.json`
- Backend Vercel server: `backend/vercel.json`
- Render/Netlify backend redirect: `backend/netlify.toml`
- Backend environment example: `backend/.env.example`
- Frontend environment example: `frontend/.env.example`
- Admin environment example: `admin/.env.example`

No production credentials are stored in these files.

## Environment Variable Findings

Only key names can be verified locally:

- Backend: `PORT` present in local `.env`.
- Frontend: `VITE_BACKEND_URL` present locally.
- Admin: `VITE_BACKEND_URL` present locally.

The existing production environment values for MongoDB, JWT, Cloudinary, SMTP, payment providers and admin credentials were not accessed or modified.

## Node.js and Package Compatibility

- Backend engine: Node 22.
- Frontend Vite 8 build passed on local Node 22.
- Admin Vite 8 build passed on local Node 22.
- React remains on React 18.
- React Router 7 compatibility build passed.
- Mongoose 9 package compatibility source tests passed.
- bcrypt 6 hash/compare test passed.
- Multer 2 memory-storage test passed.
- Nodemailer 10 transport test passed.

## Validation Results

- Backend tests: 42 passed.
- Frontend production build: passed.
- Admin production build: passed.
- Frontend lint: passed.
- Admin lint: passed.
- Backend syntax/build: passed.
- Backend full npm audit: 0 findings.
- Frontend full npm audit: 0 findings.
- Admin full npm audit: 0 findings.

## Browser Checks

- Public patient homepage rendered successfully on desktop and 390px mobile viewport.
- Admin login page rendered successfully.
- Existing public Vercel domain returned HTTP 200.
- Runtime login/dashboard/API verification remains blocked by database credentials and backend health/configuration.

## Database

- No database credentials were accessed.
- No database migration was executed.
- No database data was changed.
- Existing MongoDB records remain untouched.
- Index creation script exists at `scripts/mongodb-create-indexes.js`.

## Rollback Instructions

### Vercel

1. Open the existing Vercel project.
2. Open Deployments.
3. Select the last successful deployment before this commit.
4. Use the Vercel Promote/Rollback action.
5. Re-test the patient/admin routes and API URL.

Do not remove or recreate the existing Vercel projects.

### Render

1. Open the existing Render service.
2. Open Deploys.
3. Roll back or redeploy the last successful commit.
4. Verify `/` and `/health`.
5. Verify `MONGODB_URI`, JWT and CORS settings remain unchanged.

### Git

To keep the rollback checkpoint locally:

```powershell
git switch main
git reset --hard 2a298730ca9882397b0dceb81a204cc79f16
```

Do not run this reset if there are uncommitted local changes. The preview branch remains available:

```text
deployment/preview-2026-12-13
```

## Promotion Status

No promotion to production was performed.

Promote to production only after:

1. Preview aliases are available and verified.
2. Render `/health` exposes the new backend code.
3. MongoDB test database and transaction/concurrency tests pass.
4. Real patient/admin/doctor dashboards are tested.
5. Private storage, SMTP, SMS and payment sandbox flows are configured and tested.
6. CORS and production environment variables are validated.
7. The user explicitly approves production promotion.
