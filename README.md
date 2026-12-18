# CyberSentinel AI

Autonomous multi-agent cyber threat detection, investigation, and response workspace.

## Project status
Defensive cybersecurity software for analyzing user-submitted URLs, email content, and security logs. It uses safe sample data for demonstrations and does not execute malware or perform offensive actions.

## Capabilities
- Six specialist workflow modules: Threat Detection, Investigation, Threat Intelligence, Risk Analysis, Response, and Digital Forensics.
- Analyst dashboard for URL, phishing-message, and log analysis.
- Evidence summaries, risk scoring, and defensive recommendations.
- Human review before any consequential response action.

## Stack
- Next.js App Router, TypeScript, Tailwind CSS
- Google Gemini Developer API via the official `@google/genai` SDK (server-side only)
- PostgreSQL with Prisma
- Auth.js authentication
- Vercel deployment

## Local setup
1. Install Node.js 22 or newer.
2. Clone this repository and run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in the values.
4. Run `npx prisma generate` and `npx prisma db push`.
5. Start the app with `npm run dev`.

Never commit API keys or database credentials. Keep secrets in local environment files and Vercel Environment Variables.

## Environment variables
- `GEMINI_API_KEY`: Google AI Studio API key. Keep it server-side; never prefix it with `NEXT_PUBLIC_`.
- `DATABASE_URL`: PostgreSQL connection string.
- `AUTH_SECRET`: Auth.js secret.
- `AUTH_URL`: Application URL.

Create a Gemini API key at https://aistudio.google.com/apikey.

## Deployment
Import this repository into Vercel, configure the environment variables, and deploy. For the production deployment, add `GEMINI_API_KEY` to the Vercel project's Production environment before redeploying. Analysis requests are bounded server-side operations suitable for serverless execution.

## Safety and scope
CyberSentinel AI is intended for defensive security operations, training, and controlled demonstrations. Findings are advisory; analysts must review recommendations before taking action. Threat Intelligence and Digital Forensics entries remain marked as skipped when live reputation sources or structured host telemetry are not configured.
