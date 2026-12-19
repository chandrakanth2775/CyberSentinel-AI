# CyberSentinel AI

Autonomous multi-agent cyber threat detection, investigation, and response workspace.

## Project status
Defensive cybersecurity software for analyzing user-submitted URLs, email content, and security logs. It uses safe sample data for demonstrations and does not execute malware or perform offensive actions.

## Capabilities
- Six specialist workflow modules: Threat Detection, Investigation, Threat Intelligence, Risk Analysis, Response, and Digital Forensics.
- Analyst dashboard for URL, phishing-message, and log analysis.
- Evidence summaries, risk scoring, and defensive recommendations.
- Google and email/password sign-in using Auth.js.
- Human review before any consequential response action.

## Stack
- Next.js App Router, TypeScript, Tailwind CSS
- Google Gemini Developer API via the official `@google/genai` SDK (server-side only)
- PostgreSQL with Prisma
- Auth.js v5, Google OAuth, credentials authentication, bcrypt password hashing
- Vercel deployment

## Local setup
1. Install Node.js 22 or newer.
2. Clone this repository and run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in the values.
4. Run `npx prisma generate` and `npx prisma db push`.
5. Start the app with `npm run dev`.

Never commit API keys, OAuth secrets, or database credentials. Keep secrets in local environment files and Vercel Environment Variables.

## Environment variables
- `GEMINI_API_KEY`: Google AI Studio API key. Keep it server-side; never prefix it with `NEXT_PUBLIC_`.
- `DATABASE_URL`: PostgreSQL connection string.
- `AUTH_SECRET`: Strong random secret for Auth.js.
- `AUTH_URL`: Application URL (for production, your deployed domain).
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`: OAuth credentials from a Google Cloud OAuth client.
- `RESEND_API_KEY`: Server-side Resend API key used to deliver registration OTP emails.
- `EMAIL_FROM`: Sender identity on a domain verified with Resend, for example `CyberSentinel AI <no-reply@your-domain.com>`.

Create a Gemini API key at https://aistudio.google.com/apikey.

## Authentication
- Users can create accounts using an email address and password after verifying a six-digit email OTP. OTPs expire after 10 minutes, are stored as keyed hashes, and are limited to five verification attempts with a 60-second resend cooldown. Passwords are hashed with bcrypt before storage.
- Users can also sign in with Google OAuth.
- The application pages and analysis API require an authenticated session.
- The Prisma database must be reachable and migrated before registration or sign-in can work.

For email OTP delivery, create a Resend account, verify a sending domain, add `RESEND_API_KEY` and `EMAIL_FROM` to `.env.local` and Vercel, then redeploy. Resend's test sender is restricted to verified test recipients; use a verified domain to send to arbitrary user email addresses.

For Google OAuth, configure the authorized redirect URI as `https://YOUR_DOMAIN/api/auth/callback/google` in the Google Cloud OAuth client. Replace `YOUR_DOMAIN` with the production host.

## Deployment
Import this repository into Vercel and configure the environment variables for the required deployment environments. Ensure the Prisma database is reachable and run `npx prisma db push` against the production database after reviewing the schema. Redeploy after adding or changing environment variables.

## Safety and scope
CyberSentinel AI is intended for defensive security operations, training, and controlled demonstrations. Findings are advisory; analysts must review recommendations before taking action. Threat Intelligence and Digital Forensics entries remain marked as skipped when live reputation sources or structured host telemetry are not configured.
