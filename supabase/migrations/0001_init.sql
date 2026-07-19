-- ============================================================================
-- DigiVelo — Initial schema
-- Digital marketplace + wallet + verification platform
-- ============================================================================

-- Extensions -----------------------------------------------------------------
create extension if not exists "pgcrypto";

-- Enums ----------------------------------------------------------------------
create type public.user_role as enum ('user', 'admin');
create type public.product_status as enum ('active', 'inactive', 'sold_out');
create type public.order_status as enum ('pending', 'completed', 'failed', 'refunded');
create type public.txn_type as enum ('credit', 'debit', 'refund', 'adjustment');
create type public.txn_status as enum ('pending', 'success', 'failed', 'reversed');
create type public.ticket_status as enum ('open', 'pending', 'resolved', 'closed');
create type public.ticket_priority as enum ('low', 'medium', 'high');

-- ============================================================================
-- Profiles (1:1 with auth.users)
-- ============================================================================
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  full_name   text,
  avatar_url  text,
  role        public.user_role not null default 'user',
  is_banned   boolean not null default false,
  wallet_balance numeric(14,2) not null default 0 check (wallet_balance >= 0),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ============================================================================
-- Categories & Products
-- ============================================================================
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  description text,
  icon        text,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

create table public.products (
  id            uuid primary key default gen_random_uuid(),
  category_id   uuid references public.categories(id) on delete set null,
  name          text not null,
  slug          text not null unique,
  description   text,
  price         numeric(14,2) not null check (price >= 0),
  image_url     text,
  status        public.product_status not null default 'active',
  auto_delivery boolean not null default true,
  featured      boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index products_category_idx on public.products(category_id);
create index products_status_idx on public.products(status);

-- Stock keys (one row = one deliverable credential / key)
create table public.product_stock (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  secret      text not null,               -- credential / license / key
  is_sold     boolean not null default false,
  order_id    uuid,
  created_at  timestamptz not null default now()
);
create index stock_available_idx on public.product_stock(product_id) where is_sold = false;

-- ============================================================================
-- Orders & delivered items
-- ============================================================================
create table public.orders (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  product_id  uuid references public.products(id) on delete set null,
  quantity    int not null default 1 check (quantity > 0),
  unit_price  numeric(14,2) not null,
  total       numeric(14,2) not null,
  status      public.order_status not null default 'pending',
  created_at  timestamptz not null default now()
);
create index orders_user_idx on public.orders(user_id);
create index orders_status_idx on public.orders(status);

create table public.order_items (
  id        uuid primary key default gen_random_uuid(),
  order_id  uuid not null references public.orders(id) on delete cascade,
  stock_id  uuid references public.product_stock(id) on delete set null,
  content   text not null,                 -- snapshot of the delivered secret
  created_at timestamptz not null default now()
);
create index order_items_order_idx on public.order_items(order_id);

-- ============================================================================
-- Wallet transactions ledger
-- ============================================================================
create table public.wallet_transactions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  type          public.txn_type not null,
  amount        numeric(14,2) not null,
  balance_after numeric(14,2) not null,
  status        public.txn_status not null default 'success',
  reference     text,
  description   text,
  metadata      jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now()
);
create index wallet_txn_user_idx on public.wallet_transactions(user_id);

-- ============================================================================
-- Payments (gateway funding attempts)
-- ============================================================================
create table public.payments (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  gateway     text not null default 'paystack',
  reference   text not null unique,
  amount      numeric(14,2) not null,
  status      public.txn_status not null default 'pending',
  raw         jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index payments_user_idx on public.payments(user_id);

-- ============================================================================
-- Notifications
-- ============================================================================
create table public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  title       text not null,
  body        text,
  type        text not null default 'info',
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);
create index notifications_user_idx on public.notifications(user_id) where is_read = false;

-- ============================================================================
-- Support tickets
-- ============================================================================
create table public.support_tickets (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  subject     text not null,
  status      public.ticket_status not null default 'open',
  priority    public.ticket_priority not null default 'medium',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create table public.ticket_messages (
  id          uuid primary key default gen_random_uuid(),
  ticket_id   uuid not null references public.support_tickets(id) on delete cascade,
  sender_id   uuid not null references public.profiles(id) on delete cascade,
  body        text not null,
  created_at  timestamptz not null default now()
);

-- ============================================================================
-- CMS: banners, blog, faqs
-- ============================================================================
create table public.banners (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  subtitle   text,
  image_url  text,
  link       text,
  active     boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create table public.blog_posts (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  slug       text not null unique,
  excerpt    text,
  content    text,
  cover_url  text,
  published  boolean not null default false,
  author_id  uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create table public.faqs (
  id         uuid primary key default gen_random_uuid(),
  question   text not null,
  answer     text not null,
  category   text,
  sort_order int not null default 0
);

-- ============================================================================
-- Audit log
-- ============================================================================
create table public.audit_logs (
  id         uuid primary key default gen_random_uuid(),
  actor_id   uuid references public.profiles(id) on delete set null,
  action     text not null,
  target     text,
  metadata   jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
