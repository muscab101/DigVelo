# DigiVelo

A modern, dark-first digital marketplace & account-verification platform —
instant automated delivery, a wallet-powered checkout, and enterprise-grade
security (Supabase RLS on every table).

## Stack

- **Next.js 16** (App Router, TypeScript, Turbopack)
- **Tailwind CSS v4** (CSS-first theme) + custom design system (glassmorphism, gradients)
- **Framer Motion** for page/entry animations & micro-interactions
- **Supabase** — Auth, Postgres (RLS), Storage, RPC functions
- **Paystack** for wallet funding (provider-agnostic webhook layer)
- Radix primitives, `sonner` toasts, `recharts` for admin analytics

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in Supabase + Paystack keys
npm run dev
```

Open http://localhost:3000.

## Project structure

```
src/
  app/                 # App Router routes
  components/
    ui/                # Design-system primitives (button, card, input, badge)
    brand/             # Logo
    marketing/         # Landing page sections
    theme-*            # next-themes provider + toggle
  lib/
    supabase/          # client / server / service / middleware clients + types
    utils.ts           # cn(), currency + date formatters
  middleware.ts        # session refresh + route guards
supabase/
  migrations/          # 0001 schema, 0002 RLS + RPC functions
```

## Database

Two migrations in `supabase/migrations/`:

- `0001_init.sql` — tables, enums, indexes (profiles, products, orders, wallet
  ledger, payments, notifications, tickets, CMS, audit log).
- `0002_rls_and_functions.sql` — RLS policies, the new-user profile trigger,
  and the atomic `purchase_product` / `credit_wallet` RPCs.

Apply with the Supabase CLI (`supabase db push`) or the SQL editor, then
regenerate types:

```bash
supabase gen types typescript --linked > src/lib/supabase/types.ts
```

## Roadmap

Foundation (design system, schema, auth plumbing, landing) is in place; next up:
auth pages, marketplace, dashboard, wallet funding, checkout, and the admin panel.
