"use server";

import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { requireUser } from "@/lib/auth";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { rateLimitByIp } from "@/lib/rate-limit";
import { fundWalletSchema } from "@/lib/validations";
import {
  initPaystackTransaction,
  verifyPaystackTransaction,
  paystackConfigured,
} from "@/lib/paystack";
import { audit } from "@/lib/audit";

export type WalletState = { error?: string } | null;

async function origin() {
  const h = await headers();
  return (
    process.env.NEXT_PUBLIC_SITE_URL ??
    `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`
  );
}

/** Start a wallet-funding transaction; redirects the user to Paystack. */
export async function fundWalletAction(
  _prev: WalletState,
  formData: FormData,
): Promise<WalletState> {
  const profile = await requireUser("/dashboard/wallet");

  const limit = await rateLimitByIp("fund", 6, 60_000);
  if (!limit.success) return { error: "Too many attempts. Please wait a moment." };

  const parsed = fundWalletSchema.safeParse({ amount: formData.get("amount") });
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Invalid amount" };

  if (!paystackConfigured()) {
    return {
      error: "Payments are not configured yet. Add your Paystack keys to enable funding.",
    };
  }

  const reference = `DV-${randomUUID()}`;
  const amountKobo = parsed.data.amount * 100;

  // Record a pending payment first (idempotency + reconciliation).
  const svc = createServiceClient();
  await svc.from("payments").insert({
    user_id: profile.id,
    reference,
    amount: parsed.data.amount,
    status: "pending",
  });

  let authUrl: string;
  try {
    const data = await initPaystackTransaction({
      email: profile.email,
      amountKobo,
      reference,
      callbackUrl: `${await origin()}/dashboard/wallet/verify?reference=${reference}`,
      metadata: { user_id: profile.id },
    });
    authUrl = data.authorization_url;
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Payment init failed" };
  }

  await audit("wallet.fund_init", {
    actorId: profile.id,
    metadata: { reference, amount: parsed.data.amount },
  });

  redirect(authUrl);
}

/**
 * Called from the Paystack callback page. Verifies with Paystack directly
 * (source of truth) and credits the wallet idempotently. The webhook does the
 * same — whichever arrives first wins; credit_wallet dedupes by reference.
 */
export async function verifyFundingAction(reference: string) {
  const profile = await requireUser("/dashboard/wallet");
  if (!paystackConfigured()) return { ok: false, message: "Payments not configured" };

  let data;
  try {
    data = await verifyPaystackTransaction(reference);
  } catch {
    return { ok: false, message: "Could not verify payment" };
  }

  if (data.status !== "success") {
    return { ok: false, message: "Payment was not completed" };
  }

  // Guard: the reference must belong to this user's pending payment.
  const svc = createServiceClient();
  const { data: payment } = await svc
    .from("payments")
    .select("id, user_id, amount, status")
    .eq("reference", reference)
    .single();

  if (!payment || payment.user_id !== profile.id) {
    return { ok: false, message: "Payment not found" };
  }

  const amountNaira = data.amount / 100;

  await svc.rpc("credit_wallet", {
    p_user_id: profile.id,
    p_amount: amountNaira,
    p_reference: reference,
    p_gateway: "paystack",
  });
  await svc
    .from("payments")
    .update({ status: "success", raw: data as never })
    .eq("reference", reference);

  await audit("wallet.fund_success", {
    actorId: profile.id,
    metadata: { reference, amount: amountNaira },
  });

  return { ok: true, message: "Wallet funded successfully" };
}
