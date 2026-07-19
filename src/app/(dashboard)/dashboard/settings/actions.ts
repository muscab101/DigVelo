"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/validations";
import { audit } from "@/lib/audit";

export type SettingsState = { error?: string; success?: string } | null;

export async function updateProfileAction(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const profile = await requireUser();
  const parsed = profileSchema.safeParse({ fullName: formData.get("fullName") });
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.fullName })
    .eq("id", profile.id);
  if (error) return { error: "Could not update profile." };

  await audit("profile.update", { actorId: profile.id });
  revalidatePath("/dashboard/settings");
  return { success: "Profile updated." };
}
