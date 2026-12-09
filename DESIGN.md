---
name: NRS Studio
description: Multi-tenant agency and client workspace anchored in warm chalk linen, crisp indigo actions, burnished brass highlights, and tabular Geist typography.
colors:
  tailored-indigo: "#1E3A8A"
  indigo-bright: "#2D5BE0"
  burnished-brass: "#B45309"
  chalk-linen: "#F6F4EE"
  card-paper: "#FFFFFF"
  cream-seam: "#EFEAE0"
  obsidian-desk: "#131210"
  espresso-ink: "#191614"
  parchment-ink: "#F2EFE8"
  muted-ink: "#5C544C"
  linen-border: "#DDD6C7"
  forest-success: "#15803D"
  crimson-alert: "#C52020"
typography:
  display:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  label:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.02em"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "48px"
  2xl: "80px"
components:
  button-primary:
    backgroundColor: "{colors.tailored-indigo}"
    textColor: "{colors.chalk-linen}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "#1B347C"
  button-outline:
    backgroundColor: "{colors.card-paper}"
    textColor: "{colors.espresso-ink}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  card-sheet:
    backgroundColor: "{colors.card-paper}"
    textColor: "{colors.espresso-ink}"
    rounded: "{rounded.lg}"
    padding: "24px"
  input-field:
    backgroundColor: "{colors.card-paper}"
    textColor: "{colors.espresso-ink}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
    height: "44px"
  badge-brass:
    backgroundColor: "#F6EBD8"
    textColor: "{colors.burnished-brass}"
    rounded: "{rounded.md}"
    padding: "2px 10px"
---

# Design System: NRS Studio

## Overview

**Creative North Star: "The Atelier Client Book & Ledger"**

NRS Studio treats every agency account and client subaccount like an organized studio dossier laid out on quiet paper rather than a neon SaaS console. Light mode opens on warm chalk linen (`#F6F4EE`) bounded by crisp 1px parchment seams (`#DDD6C7`), while dark mode shifts deliberately into an obsidian drafting surface (`#131210`) with warm parchment ink (`#F2EFE8`). Primary actions are reserved for Tailored Indigo (`#1E3A8A`), paired with restrained Burnished Brass (`#B45309`) markers for indexed steps, tier recommendations, and client capacity indicators.

Across public onboarding pages, agency portfolio views, Kanban pipelines, CRM tables, and the full-viewport funnel editor, information earns hierarchy through weight, spacing, hairline rules, and `tabular-nums` alignment rather than gradients or stacked drop shadows. Controls favor generous touch clearance (minimum 44px on form inputs and primary navigation triggers), zero invented claims, and clear active workspace framing between the parent agency and each isolated client subaccount.

**Key Characteristics:**
- Warm chalk linen ground (`#F6F4EE`) in light mode paired with obsidian dark mode (`#131210`) and espresso/parchment ink contrast
- Structural 1px borders (`#DDD6C7`) conveying depth alongside faint ambient sheet shadows rather than blur-glass or decorative halos
- Self-hosted `Geist` sans display and body copy paired with `Geist Mono` tabular numerals for INR pricing (`₹`), metrics, IDs, and timestamps
- Restrained Tailored Indigo (`#1E3A8A`) reserved for primary actions and active navigation states, with Burnished Brass (`#B45309`) scoped to indexed markers and recommendations
- Accessible defaults throughout: visible `:focus-visible` outlines, forced-colors fallbacks, `prefers-reduced-motion` safeguards, and explicit `44px` minimum mobile hit targets

## Colors

The palette anchors calm paper surfaces in neutral chalk and obsidian tones while rationing chroma exclusively to Tailored Indigo actions, Burnished Brass highlights, and semantic status signals.

### Primary
- **Tailored Indigo** (`#1E3A8A`): Reserved for primary buttons (`Start free`, form submits, active upgrade cards), active navigation pills, focus rings, and selected subaccount states. Shifts to **Indigo Bright** (`#2D5BE0`) on dark surfaces to preserve crisp contrast.

### Secondary
- **Burnished Brass** (`#B45309`): Used sparingly for active step prefixes (`STEP 01`), "Recommended" / "Most popular" plan badges, white-label dossier chips, and selection highlights (`::selection` tinted wash).

### Neutral
- **Chalk Linen** (`#F6F4EE`): Default light canvas background across public pages and authenticated studio shells.
- **Card Paper** (`#FFFFFF`): Elevated sheet surface for ledger cards, interactive previews, modals, and form inputs.
- **Cream Seam** (`#EFEAE0`): Muted secondary band background, inactive button track, and custom scrollbar track.
- **Obsidian Desk** (`#131210`): Dark-mode page canvas with dark warm charcoal elevation (`#1A1816` cards).
- **Espresso Ink** (`#191614`): Primary body and display ink in light mode, inverted to **Parchment Ink** (`#F2EFE8`) in dark mode.
- **Muted Ink** (`#5C544C`): Secondary metadata, table column headings, and supporting subtitles.
- **Linen Border** (`#DDD6C7`): 1px structural hairline dividers separating navigation rails, cards, table rows, and accordion items.

### Named Rules
**The Restrained Indigo Rule.** Reserve saturated Tailored Indigo (`#1E3A8A`) for primary CTAs, active tabs, and selection states so primary actions remain immediately scannable within dense operational views.

**The No Left-Stripe Rule.** Never mark KPI cards or callouts with colored thick left or right borders (`border-l-4`); differentiate hierarchy through grid placement, typographic weight contrast, and hairline perimeter frames.

## Typography

**Display Font:** Geist (self-hosted WOFF2/WOFF variable font, system UI fallback)
**Body Font:** Geist (self-hosted variable font stack, system UI fallback)
**Label/Mono Font:** Geist Mono (self-hosted variable font with `ui-monospace` fallback)

**Character:** Calm geometric clarity without compressed novelty or ultra-heavy strokes (`600` semi-bold caps display weight), letting `Geist Mono` carry timestamps, currency (`₹49`, `₹199`), ledger codes, and table figures with tabular alignment (`tabular-nums`).

### Hierarchy
- **Display** (600, clamp 36px to 60px / `3.75rem`, line-height 1.05): Landing hero statement with balanced line wrapping (`text-wrap: balance`).
- **Headline** (600, 30px to 36px / `2.25rem`, line-height 1.12): Major section titles and authenticated workspace page headings.
- **Title** (600, 18px / `1.125rem`, line-height 1.35): Card titles, modal titles, and workflow step headers.
- **Body** (400, 16px / `1rem`, line-height 1.6): Concise operational copy constrained to 60–75 characters per line on long-form sections (`text-wrap: pretty`).
- **Label** (500–600 monospace, 12px / `0.75rem`, tracking +0.02em): Step prefixes, client subdomain labels, metric table figures, and status badges.

### Named Rules
**The Plain Heading Rule.** Headings speak directly without eyebrow labels or decorative kickers sitting above `<h1>` elements.

**The Tabular Figures Rule.** Numeric INR balances, contact counts, team seat counts, and timestamps always enable `tabular-nums` (via `.tabular-data`) so stacked ledger values align vertically.

## Layout

Public pages anchor to a symmetric `max-w-6xl` (`1152px`) container with 16px/24px (`px-4 sm:px-6`) horizontal edge gutters and vertical section seams separated by full-width 1px `border-border` lines. The hero pairs left-aligned copy (6 columns, max 680px) with the interactive Dossier Console (6 columns). Below, a sticky 5-column overview pairs with a 7-column bound module list; three-step workflow and three-column INR pricing grids maintain balanced card heights.

Authenticated workspace consoles adopt a persistent `280px` left rail (`MenuOptions`) paired with a fixed `64px` top utility bar (`InfoBar`, offset `md:left-[280px]` on desktop) and a clean centered page container (`max-w-7xl` for dashboards, tables, and media buckets; `max-w-4xl` for checklists and pipeline settings). Mobile layouts (`<768px`) slide nav behind an opaque full-viewport trigger panel and collapse grids cleanly into single columns with zero horizontal overflow.

## Elevation & Depth

Surfaces remain flat and tactile at rest, using warm tonal steps (`Chalk Linen` canvas → `Card Paper` elevated sheet) and 1px hairline seams (`Linen Border`) to establish spatial hierarchy without neon glows or blurred backdrop chrome. Subtle warm offsets elevate interactive workspace showcases, popovers, and modal sheets.

### Shadow Vocabulary
- **Sheet Elevation** (`box-shadow: 0 1px 2px rgb(26 23 21 / 0.05), 0 12px 28px -12px rgb(26 23 21 / 0.1)`): Applied gently to primary dossier sheets and interactive previews.
- **Featured Console Elevation** (`box-shadow: 0 24px 48px -16px rgb(26 23 21 / 0.16)`): Reserved for the hero interactive workspace preview card.

### Named Rules
**The Hairline Seam Rule.** Separate sections, workspace rails, headers, and table rows with crisp 1px borders (`#DDD6C7` light / `#2C2824` dark) rather than blurry shadows or thick divider stripes.

## Shapes

All interactive controls, containers, and preview frames share a crisp architectural radius system rooted at `--radius: 0.5rem` (`8px`): outer cards and sheets use `8px` (`rounded-lg`), buttons, badges, tabs, and inputs use `6px` (`rounded-md`), small inner list blocks and checkboxes use `4px` (`rounded-sm`), and semantic indicators or avatars use full circles (`9999px`).

## Components

Every shared UI primitive is harmonized on crisp borders, calm surface shifts, active press feedback (`active:scale-[0.985]`), and keyboard-accessible focus rings (`outline: 2px solid ring; outline-offset: 2px`).

### Buttons
- **Shape:** Subtle tailored rectangle (`6px` radius / `rounded-md`).
- **Primary:** Solid Tailored Indigo fill (`#1E3A8A`) with Chalk Linen text (`#F8F6F0`), default height `40px` (`44px` on `lg`), semi-bold `14px` text.
- **Hover / Focus:** Gentle darkening (`90%` opacity mix) over 200ms cubic-bezier easing `(0.22, 1, 0.36, 1)`; `2px` ring offset on `:focus-visible`.
- **Secondary / Outline / Ghost:** Outlined `Card Paper` surface with 1px `Linen Border`, or transparent ghost surface shifting into `Cream Seam` (`#EFEAE0`) on hover; destructive actions use high-contrast Crimson (`#C52020`).

### Badges & Chips
- **Style:** Compact `6px` pill (`rounded-md`), 1px border, `12px` medium type.
- **State:** `brass` (`#B45309` ink on soft brass tint) for recommendations/white-label/pending invites; `success` (`#15803D`) for active subscriptions/live subdomains/active contacts; `secondary` for neutral counts and drafts.

### Cards / Containers
- **Corner Style:** Tailored `8px` radius (`rounded-lg`).
- **Background:** Crisp `Card Paper` (`#FFFFFF` light / `#1A1816` dark) on `Chalk Linen`/`Obsidian Desk` canvas.
- **Shadow Strategy:** Minimal warm sheet elevation at rest, clean 1px border (`border-border`).
- **Internal Padding:** Consistent `24px` (`p-6`) across card headers and bodies.

### Inputs / Fields
- **Style:** 1px stroke (`hsl(var(--input))`), `Card Paper` fill, `6px` radius (`rounded-md`), mobile-safe `44px` (`h-11`) height, `:user-invalid` crimson feedback.
- **Focus:** Smooth `2px` Tailored Indigo focus ring with `2px` offset and themed indigo caret (`caret-color`).

### Navigation
- **Style, typography, default/hover/active states, mobile treatment:** Sticky solid `64px` top bar with `Workspace`, `Workflow`, `Pricing`, `FAQ` anchors, Clerk auth controls, and light/dark `ModeToggle`; mobile `<768px` expands into an opaque full-viewport Chalk Linen normal-flow sheet (`100dvh`) with 48px touch links, `Escape` dismissal, and `Sign in` / `Start free` actions. Workspace rail fixes at `280px` width on desktop with `aria-current="page"` active links and account switcher modal.

### Client Dossier Console (Signature Component)
Three-tab interactive hero preview (`01 Subaccounts`, `02 Funnels`, `03 Pipelines`) enabling visitors to inspect isolated client dossiers, toggle responsive canvas widths (`Desktop`, `Tablet`, `Mobile`), and review INR pipeline values directly above the fold on `/site`.

## Do's and Don'ts

### Do:
- **Do** use native 1px borders (`#DDD6C7` / `#2C2824`) and warm paper surface shifts (`#F6F4EE` → `#FFFFFF`) to delineate workspace hierarchy.
- **Do** apply `font-mono` with `tabular-nums` (`.tabular-data`) on INR figures (`₹`), member counts, timestamps, and step indices.
- **Do** maintain at least `44px` interactive height on form inputs, navigation links, and mobile toggle controls.
- **Do** declare `color-scheme` and `:focus-visible` outlines alongside `@media (forced-colors: active)` and `prefers-reduced-motion` rules.

### Don't:
- **Don't** add gradient backgrounds, neon box-shadow glows, gradient clip text, or colored left accent stripes (`border-l-4`) to cards.
- **Don't** place decorative uppercase eyebrow pills above headings (`<h1>`, `<h2>`) — let headings stand cleanly on their own weight.
- **Don't** ship placeholder third-party customer logos, invented metrics, Stripe references in Razorpay-powered billing flows, or hard-coded dark-only text classes (e.g., `!text-white`, `hover:bg-slate-800`) on shared light/dark surfaces.
