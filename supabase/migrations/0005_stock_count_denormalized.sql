-- ============================================================================
-- Denormalize available-stock count onto products, maintained by a trigger,
-- so the public product_listings view can use security_invoker (respecting the
-- caller's RLS) instead of SECURITY DEFINER — and avoid a per-row subquery.
-- ============================================================================

alter table public.products
  add column if not exists stock_count int not null default 0;

-- Backfill from current unsold stock.
update public.products p set stock_count = (
  select count(*) from public.product_stock s
  where s.product_id = p.id and s.is_sold = false
);

-- Maintain stock_count as stock rows are added, sold, or removed.
create or replace function public.sync_stock_count()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if not new.is_sold then
      update public.products set stock_count = stock_count + 1 where id = new.product_id;
    end if;
  elsif tg_op = 'DELETE' then
    if not old.is_sold then
      update public.products set stock_count = greatest(stock_count - 1, 0) where id = old.product_id;
    end if;
  elsif tg_op = 'UPDATE' then
    if old.is_sold is distinct from new.is_sold then
      if new.is_sold then
        update public.products set stock_count = greatest(stock_count - 1, 0) where id = new.product_id;
      else
        update public.products set stock_count = stock_count + 1 where id = new.product_id;
      end if;
    end if;
  end if;
  return null;
end;
$$;
revoke execute on function public.sync_stock_count() from public, anon, authenticated;

drop trigger if exists trg_stock_count on public.product_stock;
create trigger trg_stock_count
  after insert or update or delete on public.product_stock
  for each row execute function public.sync_stock_count();

-- Recreate the view with security_invoker so it enforces the caller's RLS.
create or replace view public.product_listings
with (security_invoker = true) as
select
  p.id, p.category_id, p.name, p.slug, p.description, p.price, p.image_url,
  p.status, p.auto_delivery, p.featured, p.created_at,
  c.name as category_name, c.slug as category_slug,
  p.stock_count as stock
from public.products p
left join public.categories c on c.id = p.category_id
where p.status <> 'inactive';

grant select on public.product_listings to anon, authenticated;
