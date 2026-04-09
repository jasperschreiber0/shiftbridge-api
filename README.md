# ShiftBridge API

Webhook receiver + API for ShiftBridge shift marketplace.

## Setup

```bash
npm install
PORT=3000 node index.js
```

## Endpoints

- `GET /health` — Health check
- `POST /webhooks/stripe` — Stripe webhook receiver

## Environment

- `PORT` — Server port (default: 3000)
- `STRIPE_SECRET_KEY` — Stripe API secret
- `STRIPE_WEBHOOK_SECRET` — Stripe webhook signing secret
