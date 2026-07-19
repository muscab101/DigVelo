import { createServiceClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/types";

/**
 * Append a row to the audit log. Uses the service client so it always
 * succeeds regardless of the caller's RLS context. Fire-and-forget: never
 * let audit failures break the primary action.
 */
export async function audit(
  action: string,
  opts: { actorId?: string | null; target?: string; metadata?: Json } = {},
) {
  try {
    const svc = createServiceClient();
    await svc.from("audit_logs").insert({
      actor_id: opts.actorId ?? undefined,
      action,
      target: opts.target,
      metadata: opts.metadata ?? {},
    });
  } catch (err) {
    console.error("[audit] failed to record", action, err);
  }
}
