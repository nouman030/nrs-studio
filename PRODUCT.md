# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are digital and marketing agencies (primarily India and INR-focused) managing multiple client accounts, along with their agency team members and client sub-account users/guests.

- **Agency Owners & Admins:** create and configure the agency workspace, manage Razorpay subscriptions, invite teammates, assign per-sub-account access permissions, and monitor portfolio capacity and client sub-accounts.
- **Sub-account Team Members & Client Users:** operate inside an isolated client workspace to build multi-step marketing funnels, manage sales pipelines and deal tickets, maintain contacts, and organize uploaded media assets.

## Product Purpose

NRS Studio consolidates multi-client agency operations into a single multi-tenant workspace so teams do not have to split client management, funnel building, pipeline tracking, contact records, and media storage across separate tools.

## Positioning

A multi-tenant white-label agency operating platform combining isolated client sub-accounts, role-based per-sub-account permissions, a visual drag-and-drop funnel page builder with live subdomain publishing (`[domain]` / `[domain]/[path]`), Kanban sales pipelines, and Razorpay INR subscription tiers in one unified Next.js application.

## Operating Context

- **Public marketing & onboarding:** `/` (`/site`) explains the platform, steps, and INR plans, leading to Clerk-authenticated `/agency/sign-up` and `/agency/sign-in`, then agency creation (`/agency`).
- **Agency console (`/agency/[agencyid]`):** overview dashboard (standard and paid subscription tiers), sub-accounts directory (`/all-subaccounts`), team & role permissions (`/team`), Razorpay billing (`/billing`), onboarding launchpad (`/launchpad`), and agency/user settings (`/settings`).
- **Sub-account console (`/subaccount/[subaccountId]`):** client overview dashboard, Kanban deal pipelines (`/pipelines/[pipelineId]`), funnel directory & visual page editor (`/funnels/[funnelId]/editor/[funnelPageId]`), contacts directory (`/contacts`), media bucket (`/media`), launchpad (`/launchpad`), and settings (`/settings`).
- **Published client funnels:** served on configured custom subdomains (`[domain]` and `[domain]/[path]`).

## Capabilities and Constraints

- **Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS 3.4, Radix UI / shadcn/ui, Prisma + MySQL, Clerk authentication, UploadThing media uploads, and Razorpay INR subscriptions (`Free` Starter, `₹49/month` Basic, `₹199/month` Unlimited).
- **Plan limits & truth:** Starter Free (3 sub-accounts, 2 team members, unlimited pipelines), Basic `₹49/month` (5 funnels, 10 sub-accounts, 10 team members, automated billing), Unlimited `₹199/month` (unlimited sub-accounts, team members, funnels, rebilling, 24/7 support). Note: `plans-info.tsx` currently shows "Up to 5 Team Members" and "1 Free Funnel" for Free — unify plan copy honestly against `constants.ts` and backend gating.
- **Cleanup commitments (confirmed):** Remove legacy Stripe/Plura placeholder items and logos (`/stripelogo.png`, unimplemented Stripe Connect prompt, `support@agency.com` fallback), wire dead dashboard links (`/subaccount-create`, `/team-invite`, `/funnels/create`, `/contacts/create`, `/pipelines/create`, non-working `Manage` buttons) to real modals/routes, and avoid invented testimonials, customer logos, or metrics.
- **Workflow & verification:** Code-first build path; local browser verification and visual checks executed via `C:\obscura-x86_64-windows\obscura.exe` (`--allow-private-network`).

## Brand Commitments

- **Brand name & mark:** NRS Studio (`public/assets/nrs.svg`, `public/assets/nrs.png`, favicon/icons in `public/`).
- **White-label support:** Agency and sub-account logos dynamically appear in the workspace shell (`whiteLabel` flag on `Agency`).
- **Currency:** INR (`₹`) pricing and pipeline/ticket values.

## Evidence on Hand

- Existing brand assets: `public/assets/nrs.svg`, `public/assets/nrs.png`, `public/assets/preview.png`, `public/icon0.svg`, `public/icon1.png`, `public/apple-icon.png`, `public/favicon.ico`.
- Live database schema (`prisma/schema.prisma`), Clerk auth routes, UploadThing media routes, and Razorpay subscription APIs (`src/app/api/razorpay/*`).
- **Absences (must not be fabricated):** No verified third-party customer logos, testimonials, case studies, or live usage counts exist in the repository.

## Product Principles

1. **Multi-tenant clarity:** Users must always know whether they are operating at the Agency level or inside a specific client Sub-account, with fast switching and zero ambiguity.
2. **Honest product proof over generic claims:** Show real workspace mechanics and accurate plan/capability details rather than decorative metrics or fabricated social proof.
3. **Zero dead ends:** Every action button, launchpad item, and table action in both Agency and Sub-account workspaces must resolve to a working modal, inline control, or real route.
4. **Consistent operational grammar:** Shared navigation, modals, tables, forms, and feedback states must feel like one cohesive tool across every page, while preserving full functionality in the Funnel Editor and Kanban Pipeline.
