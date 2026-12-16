# CyberSentinel AI

Autonomous multi-agent cyber threat detection, investigation, and response workspace.

## Project status
Initial application scaffold. This is defensive cybersecurity software for analyzing user-submitted URLs, email content, and security logs. It uses safe sample data for demonstrations and does not execute malware or perform offensive actions.

## Planned capabilities
- Six specialized agents: Detection, Investigation, Threat Intelligence, Risk Analysis, Response, and Digital Forensics.
- Analyst dashboard for URL, phishing-message, and log analysis.
- Evidence summaries, risk scoring, incident timelines, and downloadable reports.
- Human approval before any consequential response action.

## Stack
- Next.js App Router, TypeScript, Tailwind CSS
- OpenAI API (server-side only)
- PostgreSQL with Prisma
- Auth.js authentication
- Vercel deployment

## Local setup
1. Install Node.js 20 or newer.
2. Clone this repository and run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in the values.
4. Run `npx prisma generate` and `npx prisma db push`.
5. Start the app with `npm run dev`.

Never commit API keys or database credentials. Keep secrets in local environment files and Vercel Environment Variables.

## Environment variables
See `.env.example`. The OpenAI key must only be used in server-side code.

## Deployment
Import this repository into Vercel, configure the environment variables, and deploy. Analysis requests are bounded server-side operations with persisted state, suitable for serverless execution.

## Safety
CyberSentinel AI is intended for defensive security operations, training, and controlled demonstrations. Findings are advisory; analysts must review recommendations before taking action.
