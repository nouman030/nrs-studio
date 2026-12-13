# NRS Studio

A multi-tenant agency platform. Agency owners manage client sub-accounts, build funnels with a drag-and-drop builder and publish them on subdomains, run Kanban sales pipelines, control team permissions, and pay for monthly plans in INR through Razorpay.

## Features

- **Agency workspace** with team invitations and role-based access (owner, admin, members)
- **Client sub-accounts** that are isolated, each with its own permissions
- **Funnel builder** with live subdomain publishing
- **Sales pipelines** on a Kanban board, with deal tracking
- **Media uploads** via UploadThing
- **Monthly INR subscriptions** via Razorpay, with webhook-based activation and self-serve cancellation

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Prisma · PostgreSQL · Clerk · Razorpay · UploadThing

## Getting started

**Requirements:** Node.js 20+, a PostgreSQL database, and accounts for Clerk, UploadThing and Razorpay.

```bash
git clone https://github.com/nouman030/nrs-studio.git
cd nrs-studio
npm install
cp .env.example .env   # then fill in the values
npx prisma migrate dev
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

See `.env.example` for the full list. The important groups:

| Group | Variables | Notes |
| --- | --- | --- |
| Clerk | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, sign-in/sign-up URLs | Auth |
| Database | `DATABASE_URL` | PostgreSQL connection string for Prisma |
| App URLs | `NEXT_PUBLIC_URL`, `NEXT_PUBLIC_DOMAIN`, `NEXT_PUBLIC_SCHEME` | Public base URL of the app |
| UploadThing | `UPLOADTHING_SECRET`, `UPLOADTHING_APP_ID`, `UPLOADTHING_TOKEN` | File uploads |
| Razorpay | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RAZORPAY_PLAN_199`, `RAZORPAY_PLAN_49` | Billing |

## Razorpay setup

1. **Create two monthly plans** in Razorpay under *Subscriptions → Plans*: one at ₹199/month and one at ₹49/month. Copy their IDs (they start with `plan_`) into `RAZORPAY_PLAN_199` and `RAZORPAY_PLAN_49`.
2. **Use one mode everywhere.** The API keys and the plan IDs must come from the same Razorpay account and the same mode. Test keys (`rzp_test_...`) need test plans, and live keys (`rzp_live_...`) need live plans.
3. **Enable recurring payments** for your account (cards or UPI Autopay) under *Payment methods*.
4. **Add a webhook** under *Settings → Webhooks*:
   - URL: `https://your-domain.com/api/razorpay/webhook`
   - Events: `subscription.charged`, `subscription.cancelled`, `subscription.completed`, `subscription.halted`
   - Secret: copy it into `RAZORPAY_WEBHOOK_SECRET`

If payments fail right after the checkout opens, check the server logs. The subscribe endpoint returns the Razorpay error message, for example `Razorpay: The id provided does not exist`. That usually means a plan ID or key belongs to a different account or mode.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |

## Project structure

```
src/
├── app/            # Routes (App Router) and API route handlers
│   └── api/        # invitations, razorpay, uploadthing
├── components/     # UI components
├── hooks/          # Custom React hooks
├── lib/            # Database, auth helpers, Razorpay client and plans
└── providers/      # React context providers
prisma/             # Prisma schema
```

## Deployment

The app is built for Vercel. Add every variable from `.env.example` to the project's Environment Variables, set `NEXT_PUBLIC_URL` to your production domain, and point the Razorpay webhook at the production URL.

