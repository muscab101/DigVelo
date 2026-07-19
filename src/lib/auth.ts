import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/supabase/types";

/** True once Supabase env keys are present. */
export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

/** Current auth user (or null). Memoized per request. */
export const getUser = cache(async () => {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

/** Current user's profile row (or null). Memoized per request. */
export const getProfile = cache(async (): Promise<Profile | null> => {
  const user = await getUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  return data ?? null;
});

/** Redirect to /login unless authenticated. Returns the profile. */
export async function requireUser(redirectTo = "/dashboard") {
  const profile = await getProfile();
  if (!profile) redirect(`/login?redirect=${encodeURIComponent(redirectTo)}`);
  if (profile.is_banned) redirect("/banned");
  return profile;
}

/** Redirect non-admins away. Returns the admin profile. */
export async function requireAdmin() {
  const profile = await getProfile();
  if (!profile) redirect("/login?redirect=/admin");
  if (profile.role !== "admin") redirect("/dashboard");
  return profile;
}
