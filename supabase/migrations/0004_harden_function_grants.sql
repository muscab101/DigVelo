-- ============================================================================
-- Security hardening — lock down SECURITY DEFINER functions.
--
-- Postgres grants EXECUTE to PUBLIC by default, so revoking from anon/
-- authenticated alone is NOT enough. We revoke from PUBLIC explicitly so that
-- only the service role (which bypasses grants) can call trusted functions.
-- ============================================================================

-- credit_wallet: money-crediting — service role ONLY (webhook / admin).
revoke execute on function public.credit_wallet(uuid, numeric, text, text)
  from public, anon, authenticated;

-- Trigger helper functions must never be callable over the REST/RPC API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;

-- purchase_product: only signed-in users (already granted to authenticated).
revoke execute on function public.purchase_product(uuid, int) from public, anon;

-- Pin a stable search_path on the updated_at trigger function.
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;
