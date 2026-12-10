# Global Luxury Time — Website project

This repository contains the complete Node.js website starter: responsive frontend, Express API, Supabase SQL schema, Paystack checkout initialization and server-side payment verification.

## Requirements
- Node.js 20 or newer
- A Supabase project
- Paystack account with test API keys and verified monthly/yearly plan codes

## Run locally
1. Copy `.env.example` to `.env`.
2. Fill the values in `.env`. Never commit `.env`.
3. Install and start:
   ```bash
   npm install
   npm start
   ```
4. Open http://localhost:10000

## Supabase setup
Open Supabase SQL Editor and run the complete contents of `supabase/schema.sql`.
Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the hosting provider's server environment only. The service-role secret must never be placed in frontend JavaScript or committed to GitHub.

## Render setup
- Repository root: leave Root Directory blank.
- Runtime: Node.
- Build command: `npm install`
- Start command: `npm start`
- Add environment variables from `.env.example` in Render.
- Set `SITE_URL` to the deployed Render URL (https://...onrender.com).
- Configure a Paystack webhook to `https://YOUR-SITE/paystack/webhook`? No: use `https://YOUR-SITE/api/paystack/webhook`.

## Environment variables
`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `PAYSTACK_SECRET_KEY`, `PAYSTACK_PUBLIC_KEY`, `PAYSTACK_MONTHLY_PLAN_CODE`, `PAYSTACK_YEARLY_PLAN_CODE`, `CONTACT_EMAIL`, `CONTACT_WHATSAPP`, `SITE_URL`.

The public key and contact variables are included for configuration clarity; this server currently performs checkout initiation using the secret key and plan codes.

## Important launch checklist
- Start with Paystack test keys.
- Verify both plan codes in the Paystack dashboard and ensure their currency, amount and billing interval match the advertised membership terms. Plan codes previously discussed are not guaranteed to be active.
- Configure Paystack webhook URL as `/api/paystack/webhook`.
- Run the SQL schema before testing application submissions.
- Test a successful and failed checkout, webhook signature validation, and payment verification.
- Replace illustrative task cards and budgets with real, reviewed listings before publishing.
- Add proper Terms, Privacy, user authentication, moderation, identity/safety checks, admin tools, dispute/refund processes, and secure task-payment/escrow handling before accepting real users or payments.

## Current scope and limitations
This is a deployable website foundation, not a complete marketplace payment/escrow platform. It does not yet provide user accounts, private chat, a live wallet, task escrow, automatic payouts, admin moderation dashboard, or a complete dispute/refund workflow. Applications are saved to Supabase when configured. If Supabase is not configured, application submission directs the user to email support. Membership checkout is wired to Paystack plan codes but must be tested against the actual Paystack account. Do not accept real task payments or promise escrow/payout functionality until those features are implemented and independently tested.
