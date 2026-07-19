-- ============================================================================
-- DigiVelo — RLS policies, triggers and RPC functions
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Helper: is the current user an admin?
-- SECURITY DEFINER so RLS on profiles doesn't recurse.
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ---------------------------------------------------------------------------
-- Auto-create a profile row when a new auth user signs up
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- updated_at maintenance
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger trg_products_touch before update on public.products
  for each row execute function public.touch_updated_at();
create trigger trg_tickets_touch before update on public.support_tickets
  for each row execute function public.touch_updated_at();

-- ============================================================================
-- Enable RLS everywhere
-- ============================================================================
alter table public.profiles            enable row level security;
alter table public.categories          enable row level security;
alter table public.products            enable row level security;
alter table public.product_stock       enable row level security;
alter table public.orders              enable row level security;
alter table public.order_items         enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.payments            enable row level security;
alter table public.notifications       enable row level security;
alter table public.support_tickets     enable row level security;
alter table public.ticket_messages     enable row level security;
alter table public.banners             enable row level security;
alter table public.blog_posts          enable row level security;
alter table public.faqs                enable row level security;
alter table public.audit_logs          enable row level security;

-- ---- Profiles --------------------------------------------------------------
create policy "profiles: read own" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "profiles: update own (safe cols)" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "profiles: admin all" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- ---- Categories (public read, admin write) --------------------------------
create policy "categories: public read" on public.categories
  for select using (true);
create policy "categories: admin write" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- ---- Products (public read active, admin write) ---------------------------
create policy "products: public read" on public.products
  for select using (status <> 'inactive' or public.is_admin());
create policy "products: admin write" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- ---- Product stock (admin only; secrets never exposed to clients) ---------
create policy "stock: admin only" on public.product_stock
  for all using (public.is_admin()) with check (public.is_admin());

-- ---- Orders ---------------------------------------------------------------
create policy "orders: read own" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());
create policy "orders: admin write" on public.orders
  for all using (public.is_admin()) with check (public.is_admin());

-- ---- Order items (read via own order) -------------------------------------
create policy "order_items: read own" on public.order_items
  for select using (
    public.is_admin() or exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

-- ---- Wallet transactions ---------------------------------------------------
create policy "wallet_txn: read own" on public.wallet_transactions
  for select using (auth.uid() = user_id or public.is_admin());
create policy "wallet_txn: admin write" on public.wallet_transactions
  for all using (public.is_admin()) with check (public.is_admin());

-- ---- Payments -------------------------------------------------------------
create policy "payments: read own" on public.payments
  for select using (auth.uid() = user_id or public.is_admin());
create policy "payments: admin write" on public.payments
  for all using (public.is_admin()) with check (public.is_admin());

-- ---- Notifications --------------------------------------------------------
create policy "notif: read own" on public.notifications
  for select using (auth.uid() = user_id);
create policy "notif: update own" on public.notifications
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notif: admin write" on public.notifications
  for all using (public.is_admin()) with check (public.is_admin());

-- ---- Support tickets ------------------------------------------------------
create policy "tickets: read own" on public.support_tickets
  for select using (auth.uid() = user_id or public.is_admin());
create policy "tickets: create own" on public.support_tickets
  for insert with check (auth.uid() = user_id);
create policy "tickets: admin write" on public.support_tickets
  for all using (public.is_admin()) with check (public.is_admin());

create policy "ticket_msg: read own" on public.ticket_messages
  for select using (
    public.is_admin() or exists (
      select 1 from public.support_tickets t
      where t.id = ticket_messages.ticket_id and t.user_id = auth.uid()
    )
  );
create policy "ticket_msg: send own" on public.ticket_messages
  for insert with check (
    auth.uid() = sender_id and (
      public.is_admin() or exists (
        select 1 from public.support_tickets t
        where t.id = ticket_messages.ticket_id and t.user_id = auth.uid()
      )
    )
  );

-- ---- CMS: public read, admin write ----------------------------------------
create policy "banners: public read" on public.banners
  for select using (active or public.is_admin());
create policy "banners: admin write" on public.banners
  for all using (public.is_admin()) with check (public.is_admin());

create policy "blog: public read" on public.blog_posts
  for select using (published or public.is_admin());
create policy "blog: admin write" on public.blog_posts
  for all using (public.is_admin()) with check (public.is_admin());

create policy "faqs: public read" on public.faqs
  for select using (true);
create policy "faqs: admin write" on public.faqs
  for all using (public.is_admin()) with check (public.is_admin());

-- ---- Audit logs (admin read only) -----------------------------------------
create policy "audit: admin read" on public.audit_logs
  for select using (public.is_admin());

-- ============================================================================
-- RPC: purchase_product — atomic wallet debit + stock allocation
-- ============================================================================
create or replace function public.purchase_product(
  p_product_id uuid,
  p_quantity   int default 1
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user      uuid := auth.uid();
  v_product   public.products%rowtype;
  v_balance   numeric(14,2);
  v_total     numeric(14,2);
  v_order_id  uuid;
  v_stock     record;
  v_allocated int := 0;
  v_secrets   jsonb := '[]'::jsonb;
begin
  if v_user is null then
    raise exception 'Not authenticated' using errcode = '28000';
  end if;
  if p_quantity < 1 then
    raise exception 'Invalid quantity';
  end if;

  -- Lock product row
  select * into v_product from public.products where id = p_product_id for update;
  if not found then raise exception 'Product not found'; end if;
  if v_product.status <> 'active' then raise exception 'Product not available'; end if;

  v_total := v_product.price * p_quantity;

  -- Lock the buyer's profile row and check funds
  select wallet_balance into v_balance
    from public.profiles where id = v_user for update;
  if v_balance < v_total then
    raise exception 'Insufficient wallet balance' using errcode = 'P0001';
  end if;

  -- Create order
  insert into public.orders (user_id, product_id, quantity, unit_price, total, status)
  values (v_user, p_product_id, p_quantity, v_product.price, v_total, 'pending')
  returning id into v_order_id;

  -- Allocate stock (auto-delivery) — lock available rows
  if v_product.auto_delivery then
    for v_stock in
      select id, secret from public.product_stock
      where product_id = p_product_id and is_sold = false
      order by created_at
      for update skip locked
      limit p_quantity
    loop
      update public.product_stock
        set is_sold = true, order_id = v_order_id
        where id = v_stock.id;
      insert into public.order_items (order_id, stock_id, content)
        values (v_order_id, v_stock.id, v_stock.secret);
      v_secrets := v_secrets || to_jsonb(v_stock.secret);
      v_allocated := v_allocated + 1;
    end loop;

    if v_allocated < p_quantity then
      raise exception 'Out of stock' using errcode = 'P0002';
    end if;
  end if;

  -- Debit wallet
  update public.profiles
    set wallet_balance = wallet_balance - v_total
    where id = v_user
    returning wallet_balance into v_balance;

  insert into public.wallet_transactions
    (user_id, type, amount, balance_after, status, description, metadata)
  values
    (v_user, 'debit', v_total, v_balance, 'success',
     'Purchase: ' || v_product.name,
     jsonb_build_object('order_id', v_order_id, 'product_id', p_product_id));

  -- Complete order
  update public.orders set status = 'completed' where id = v_order_id;

  insert into public.notifications (user_id, title, body, type)
  values (v_user, 'Order completed',
          'Your purchase of ' || v_product.name || ' is ready.', 'success');

  return jsonb_build_object(
    'order_id', v_order_id,
    'total', v_total,
    'balance', v_balance,
    'items', v_secrets
  );
end;
$$;

-- ============================================================================
-- RPC: credit_wallet — trusted funding (called by webhook via service role)
-- ============================================================================
create or replace function public.credit_wallet(
  p_user_id   uuid,
  p_amount    numeric,
  p_reference text,
  p_gateway   text default 'paystack'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_balance numeric(14,2);
begin
  if p_amount <= 0 then raise exception 'Invalid amount'; end if;

  -- Idempotency: skip if this reference was already credited
  if exists (
    select 1 from public.wallet_transactions
    where reference = p_reference and type = 'credit' and status = 'success'
  ) then
    select wallet_balance into v_balance from public.profiles where id = p_user_id;
    return jsonb_build_object('balance', v_balance, 'duplicate', true);
  end if;

  update public.profiles
    set wallet_balance = wallet_balance + p_amount
    where id = p_user_id
    returning wallet_balance into v_balance;
  if not found then raise exception 'User not found'; end if;

  insert into public.wallet_transactions
    (user_id, type, amount, balance_after, status, reference, description, metadata)
  values
    (p_user_id, 'credit', p_amount, v_balance, 'success', p_reference,
     'Wallet funding', jsonb_build_object('gateway', p_gateway));

  insert into public.notifications (user_id, title, body, type)
  values (p_user_id, 'Wallet funded',
          'Your wallet was credited successfully.', 'success');

  return jsonb_build_object('balance', v_balance, 'duplicate', false);
end;
$$;

-- Lock down: only service role (bypasses these grants) or admins should call.
revoke execute on function public.credit_wallet(uuid, numeric, text, text) from anon, authenticated;
grant execute on function public.purchase_product(uuid, int) to authenticated;
