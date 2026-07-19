"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { audit } from "@/lib/audit";

/** Refund a completed order back to the buyer's wallet (idempotent). */
export async function refundOrderAction(orderId: string) {
  const admin = await requireAdmin();
  const svc = createServiceClient();

  const { data: order } = await svc
    .from("orders")
    .select("id, user_id, total, status")
    .eq("id", orderId)
    .single();
  if (!order || order.status !== "completed") return;

  const { data: profile } = await svc
    .from("profiles")
    .select("wallet_balance")
    .eq("id", order.user_id)
    .single();
  if (!profile) return;

  const newBalance = Number(profile.wallet_balance) + Number(order.total);

  await svc.from("profiles").update({ wallet_balance: newBalance }).eq("id", order.user_id);
  await svc.from("wallet_transactions").insert({
    user_id: order.user_id,
    type: "refund",
    amount: Number(order.total),
    balance_after: newBalance,
    status: "success",
    description: `Refund for order #${order.id.slice(0, 8)}`,
    metadata: { order_id: order.id, admin_id: admin.id },
  });
  await svc.from("orders").update({ status: "refunded" }).eq("id", order.id);
  await svc.from("notifications").insert({
    user_id: order.user_id,
    title: "Order refunded",
    body: "Your order was refunded to your wallet.",
    type: "info",
  });

  await audit("admin.order_refunded", {
    actorId: admin.id,
    target: order.id,
    metadata: { amount: Number(order.total) },
  });
  revalidatePath("/admin/orders");
}
