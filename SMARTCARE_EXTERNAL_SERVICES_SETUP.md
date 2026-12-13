# SmartCare External Services Setup

## MongoDB

Set `MONGODB_URI` or legacy `MONGO_URI`. Test with an isolated database and replica-set-compatible transactions.

## Cloudinary

Set:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Enable authenticated/private document delivery only after signed-URL tests pass.

## Email

Set SMTP host, port, credentials and sender. Test OTP and notifications with synthetic recipients.

## SMS

Set Twilio credentials only after verification limits and consent are approved.

## Payments

Set `STRIPE_SECRET_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `CURRENCY`.

Enable only with `ENABLE_PAYMENTS=true` after sandbox signature/webhook tests.

## Expansion

Set `ENABLE_EXPANSION_FEATURES=true` only after service providers, legal review and verification workflows are complete.

## Video

No provider is connected. Integration requires approved vendor credentials and secure room lifecycle.

## Feature Flags

- `ENABLE_EXPANSION_FEATURES=false`
- `ENABLE_PAYMENTS=false`
