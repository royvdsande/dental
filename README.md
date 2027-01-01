# DentalBoost

English and Dutch study space for dental students. The Next.js App Router application uses TypeScript, HeroUI, Tailwind, Motion, next-intl, Supabase Auth, Postgres and private Supabase Storage. The practice area includes a tooth atlas, exercises and an interactive Three.js restoration model.

## Practice

Open /en/preview#restoration or /nl/preview#restoration in a WebGL 2 browser. Rotate the model, select a tool and drag on the chewing surface to prepare, fill or finish. Open Details for the cross-section and feedback. The synthetic molar uses a height field and cannot reproduce undercuts. Measurements and feedback are illustrative and have not been clinically validated. Model edits and quiz answers are temporary. Study time can be logged separately.

Use #atlas, #fdi, #surfaces and #perio for the dentition map, tooth identification, surface markings and periodontal measurements. The same links work on the signed-in dashboard.

## Local development

Use Node.js 24 and npm. Copy `.env.example` to `.env.local`, set the Supabase project URL and publishable key, then run `npm ci` and `npm run dev`. The English landing page is at http://localhost:3000/en. Use /nl for Dutch. Without a project, the public pages and guest preview work independently.

- /en/preview saves guest data in this browser only. Clear it from Settings. It never writes study sessions to a user account. Under Progress, new guests can toggle illustrative data. Saving a profile or logging a session switches to their own records.
- /en/register and /en/login use Supabase. Users with no profile are sent to /en/onboarding.
- /en/dashboard requires a verified session and a profile. The Learn tab starts a self-study timer for a selected subject. Timers run in the current tab and saving a session requires confirmation. Progress totals for 7, 14 or 30 days use the local calendar and the latest 1,000 sessions. No demo figures are inserted into the database.
- /en/forgot and /en/reset handle account recovery. Open email links in the browser that requested them.

## Infrastructure

The project uses the main branch of royvdsande/dental and the Vercel project dentalboost. Set NEXT_PUBLIC_SITE_URL to https://dentalboost.royvds.nl in production. Configure independent preview environments with separate Supabase projects and exact origins. Keep all service credentials out of Next.js and Git.

For a new Supabase instance, apply the migration in supabase/migrations. It sets column grants, ownership policies, foreign keys and a private avatars bucket. The delete-account Edge Function lives in supabase/functions and uses the built-in server credentials. Deploy it with the platform JWT gateway check disabled only when using this implementation. The handler itself verifies the token with Supabase Auth, checks the confirmation, removes the caller’s avatar, revokes sessions and deletes that user. It never accepts a target user ID.

Set the Supabase Auth Site URL to the production origin and allow the following paths under both the production origin and http://localhost:3000.

- /en/auth/callback
- /nl/auth/callback
- /en/auth/recovery
- /nl/auth/recovery

Use email confirmations with the default ConfirmationURL templates. Configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) and an authenticated sender for verification and password reset outside the Supabase team. Localize email templates separately from the web interface.

For [Google sign-in](https://supabase.com/docs/guides/auth/social-login/auth-google), create a web client in Google Cloud with the exact callback shown in Supabase Auth under Google. Store its client ID and secret there. Enable NEXT_PUBLIC_GOOGLE_ENABLED and rebuild. Check the consent audience and test a complete sign-in with an authorized account before opening public enrollment.

## Verification

Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. The database test runs the real migration in an isolated PGlite database with stub Auth and Storage schemas. It checks user isolation, anonymous access and constraints.

With Chrome installed and the dev server running, use `npm run e2e`. The Google test stops at the authorization redirect. Two optional tests require TEST_ACCOUNT and TEST_PASSWORD for a fresh verified disposable account with no profile. The removal test also requires DELETE_DISPOSABLE=true and an address matching db-e2e-UUID@example.invalid. Never supply real user credentials. Check the Edge Function separately with `deno check supabase/functions/delete-account/index.ts`.

See [roadmap](ROADMAP.md) and [artwork notes](docs/artwork.md).
