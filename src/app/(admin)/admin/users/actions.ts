"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { adjustWalletSchema } from "@/lib/validations";
import { audit } from "@/lib/audit";

export async function toggleBanAction(userId: string, banned: boolean) {
  const admin = await requireAdmin();
  const svc = createServiceClient();
  await svc.from("profiles").update({ is_banned: banned }).eq("id", userId);
  await audit(banned ? "admin.user_banned" : "admin.user_unbanned", {
    actorId: admin.id,
    target: userId,
  });
  revalidatePath("/admin/users");
}

export async function setRoleAction(userId: string, role: "user" | "admin") {
  const admin = await requireAdmin();
  const svc = createServiceClient();
  await svc.from("profiles").update({ role }).eq("id", userId);
  await audit("admin.role_changed", {
    actorId: admin.id,
    target: userId,
    metadata: { role },
  });
  revalidatePath("/admin/users");
}

export type AdjustState = { error?: string; success?: string } | null;

/** Manually credit or debit a user's wallet (admin only), fully ledgered. */
export async function adjustWalletAction(
  _prev: AdjustState,
  formData: FormData,
): Promise<AdjustState> {
  const admin = await requireAdmin();
  const parsed = adjustWalletSchema.safeParse({
    userId: formData.get("userId"),
    amount: formData.get("amount"),
    reason: formData.get("reason"),
  });
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const { userId, amount, reason } = parsed.data;
  const svc = createServiceClient();

  const { data: target } = await svc
    .from("profiles")
    .select("wallet_balance")
    .eq("id", userId)
    .single();
  if (!target) return { error: "User not found." };

  const newBalance = Number(target.wallet_balance) + amount;
  if (newBalance < 0) return { error: "Adjustment would make the balance negative." };

  await svc.from("profiles").update({ wallet_balance: newBalance }).eq("id", userId);
  await svc.from("wallet_transactions").insert({
    user_id: userId,
    type: "adjustment",
    amount: Math.abs(amount),
    balance_after: newBalance,
    status: "success",
    description: `Admin adjustment: ${reason}`,
    metadata: { admin_id: admin.id, delta: amount },
  });
  await svc.from("notifications").insert({
    user_id: userId,
    title: "Wallet adjusted",
    body: `An admin ${amount >= 0 ? "credited" : "debited"} your wallet.`,
    type: amount >= 0 ? "success" : "info",
  });

  await audit("admin.wallet_adjust", {
    actorId: admin.id,
    target: userId,
    metadata: { amount, reason },
  });
  revalidatePath("/admin/users");
  return { success: "Wallet adjusted." };
}
