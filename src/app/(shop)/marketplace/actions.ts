"use server";

import { revalidatePath } from "next/cache";
import { getProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { rateLimitByIp } from "@/lib/rate-limit";
import { purchaseSchema } from "@/lib/validations";
import { audit } from "@/lib/audit";

export type PurchaseResult =
  | { ok: true; keys: string[]; balance: number }
  | { ok: false; error: string; needsAuth?: boolean; needsFunds?: boolean };

/**
 * Buy a product. All the money/stock logic runs inside the ACID-safe
 * purchase_product RPC (row locks, no double-spend, no overselling).
 */
export async function purchaseAction(
  productId: string,
  quantity: number,
): Promise<PurchaseResult> {
  const profile = await getProfile();
  if (!profile) return { ok: false, error: "Please sign in to buy.", needsAuth: true };
  if (profile.is_banned) return { ok: false, error: "Your account is restricted." };

  const limit = await rateLimitByIp("purchase", 15, 60_000);
  if (!limit.success) return { ok: false, error: "Slow down a moment and try again." };

  const parsed = purchaseSchema.safeParse({ productId, quantity });
  if (!parsed.success) return { ok: false, error: "Invalid request." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("purchase_product", {
    p_product_id: parsed.data.productId,
    p_quantity: parsed.data.quantity,
  });

  if (error) {
    const msg = error.message ?? "";
    if (msg.includes("Insufficient"))
      return { ok: false, error: "Insufficient wallet balance.", needsFunds: true };
    if (msg.includes("Out of stock"))
      return { ok: false, error: "This product just sold out." };
    if (msg.includes("not available"))
      return { ok: false, error: "This product is no longer available." };
    return { ok: false, error: "Purchase failed. Please try again." };
  }

  const result = data as { items?: string[]; balance?: number; order_id?: string };
  await audit("order.completed", {
    actorId: profile.id,
    metadata: { order_id: result.order_id, quantity: parsed.data.quantity },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/orders");
  revalidatePath("/dashboard/wallet");

  return {
    ok: true,
    keys: result.items ?? [],
    balance: Number(result.balance ?? 0),
  };
}
