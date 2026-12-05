# UX Review

A lightweight workspace for asynchronous UX and UI design reviews. Designers schedule a review window, invite reviewers, attach a Figma link, reuse criteria, and track structured feedback — without a spreadsheet.

The calendar shows when a review is open. The review page shows who still owes notes, and what they said.

## Run it

```bash
npm install
npm run dev
```

Open the local URL printed by Next.js. The dev server uses port **3847**.

## Sign in

The portal is invitation-only. Sign in uses email and password; self-service registration is disabled. The primary administrator, `arojurmetenzin@gmail.com`, can invite people from Settings → People. Invitees receive an expiring Supabase Auth link to set their password. Password recovery sends a separate secure link.

New member records are created only after an invitee sets a password. Removed accounts lose portal access while review history remains stored. Existing accounts other than the primary administrator cannot sign in unless invited again.

Workspace data is stored in Supabase Postgres. Local development without `POSTGRES_URL` uses `.data/`; Supabase Auth must be configured for invitations, password recovery, and member sign-in.

## What you can do

- Add projects, people, and criteria in Settings. People who have already signed in are added from Settings, under People.
- Reviews open on the board. The list uses the same type, project, and status filters. Pending, In progress, and Reviewed move on their own. Only the author can resolve a completed review.
- See what is due on the dashboard, including reviews that need you.
- Move a review on the calendar. Dropping it sets a new deadline.
- Send a design: project, title, Figma link, send date, how long reviewers have, optional reviewers and criteria.
- Leave feedback against a criterion, with severity and an optional Figma comment link.
- Close, reopen, archive, and remind. Marking the last reviewer done completes the review.

Settings can load a Sunrise Studio sample. You stay signed in as yourself.

## Deploy on Vercel

Create a Supabase project and configure both its Postgres database and Auth service. Add these environment variables to Vercel:

- `POSTGRES_URL`: the Transaction pooler connection string (host `pooler.supabase.com`, port `6543`).
- Postgres SSL is required. To verify the Supabase server certificate as well, download the root certificate from Database Settings → SSL Configuration and set it as `POSTGRES_CA_CERT`.
- `SUPABASE_URL` and `SUPABASE_ANON_KEY`: from the Supabase project API settings.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only; never add a `NEXT_PUBLIC_` prefix.
- `APP_URL`: the canonical deployed portal origin, such as `https://portal.example.com` (no path). Without it, email redirects use the host of the incoming request rather than Vercel's per-deployment `VERCEL_URL`.
- `AUTH_SECRET`: a long random session secret.

Configure Supabase Auth email delivery (custom SMTP recommended) and allow the deployed setup-password URLs in the Auth redirect URL allowlist. The ready-to-paste templates are in [docs/supabase-invite-template.md](docs/supabase-invite-template.md) and [docs/supabase-password-reset-template.md](docs/supabase-password-reset-template.md). Recovery emails redirect to `APP_URL/setup-password?flow=recovery`; invitation emails redirect to `APP_URL/setup-password?flow=invite`. Invite and recovery link expiration is enforced by Supabase Auth and by the portal's seven-day invitation record. The first admin login verifies the existing legacy password and migrates it into Supabase Auth; legacy password hashes are cleared after successful Supabase verification. If migration is temporarily unavailable, only the primary admin can still sign in using a verified legacy hash. Do not delete the `workspace_state` row as part of this migration.

The production build runs `scripts/migrate.mjs` before `next build`. That script is the only place that creates tables. If it throws, or if `POSTGRES_URL` is missing on Vercel, the deploy fails. Request handlers do not create tables. `POSTGRES_URL_NON_POOLING` is optional. Locally, run `npm run db:migrate` before `npm run dev` when `POSTGRES_URL` is set; `npm run dev` does that itself. With no Postgres URL, the app uses `.data/` and applies the same SQL files once, the first time that local database is created.

## Stack

Next.js, React, TypeScript, and Tailwind. Interface primitives come from shadcn/ui. Supabase Auth verifies email/password credentials, while Auth.js manages application sessions. The workspace and invitation allowlist are stored in Supabase Postgres.
