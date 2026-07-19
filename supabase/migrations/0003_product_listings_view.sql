-- ============================================================================
-- Public product listing view — exposes availability (stock count) without
-- ever revealing the secret keys in product_stock (admin-only RLS).
--
-- Runs with the view owner's privileges (security_invoker = false) so it can
-- count product_stock rows, but only non-inactive products are exposed and no
-- secret column is selected.
-- ============================================================================

create or replace view public.product_listings
with (security_invoker = false) as
select
  p.id,
  p.category_id,
  p.name,
  p.slug,
  p.description,
  p.price,
  p.image_url,
  p.status,
  p.auto_delivery,
  p.featured,
  p.created_at,
  c.name as category_name,
  c.slug as category_slug,
  coalesce(
    (select count(*) from public.product_stock s
      where s.product_id = p.id and s.is_sold = false),
    0
  )::int as stock
from public.products p
left join public.categories c on c.id = p.category_id
where p.status <> 'inactive';

-- Read-only access for everyone (the view leaks no secrets).
grant select on public.product_listings to anon, authenticated;
