import { NextResponse, type NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { verifyWebhookSignature } from "@/lib/paystack";
import { audit } from "@/lib/audit";

export const runtime = "nodejs";

/**
 * Paystack webhook. Verifies the HMAC-SHA512 signature, then credits the
 * wallet idempotently via the credit_wallet RPC (deduped by reference).
 */
export async function POST(request: NextRequest) {
  const raw = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!verifyWebhookSignature(raw, signature)) {
    return new NextResponse("Invalid signature", { status: 401 });
  }

  let event: {
    event: string;
    data: {
      reference: string;
      amount: number;
      status: string;
      metadata?: { user_id?: string };
      customer?: { email?: string };
    };
  };
  try {
    event = JSON.parse(raw);
  } catch {
    return new NextResponse("Bad payload", { status: 400 });
  }

  if (event.event !== "charge.success" || event.data.status !== "success") {
    return NextResponse.json({ received: true });
  }

  const svc = createServiceClient();
  const { reference, amount } = event.data;

  // Resolve the owning user from the payment record (source of truth).
  const { data: payment } = await svc
    .from("payments")
    .select("user_id, amount")
    .eq("reference", reference)
    .single();

  const userId = payment?.user_id ?? event.data.metadata?.user_id;
  if (!userId) {
    return NextResponse.json({ received: true, note: "no user" });
  }

  await svc.rpc("credit_wallet", {
    p_user_id: userId,
    p_amount: amount / 100,
    p_reference: reference,
    p_gateway: "paystack",
  });
  await svc
    .from("payments")
    .update({ status: "success", raw: event as never })
    .eq("reference", reference);

  await audit("wallet.webhook_credit", {
    actorId: userId,
    metadata: { reference, amount: amount / 100 },
  });

  return NextResponse.json({ received: true });
}
