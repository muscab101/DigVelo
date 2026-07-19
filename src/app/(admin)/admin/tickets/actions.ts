"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { audit } from "@/lib/audit";
import type { TicketStatus } from "@/lib/supabase/types";

export type AdminReplyState = { error?: string } | null;

export async function adminReplyAction(
  _prev: AdminReplyState,
  formData: FormData,
): Promise<AdminReplyState> {
  const admin = await requireAdmin();
  const ticketId = formData.get("ticketId") as string;
  const body = (formData.get("body") as string)?.trim();
  if (!ticketId || !body) return { error: "Enter a reply." };

  const svc = createServiceClient();
  const { data: ticket } = await svc
    .from("support_tickets")
    .select("user_id")
    .eq("id", ticketId)
    .single();
  if (!ticket) return { error: "Ticket not found." };

  await svc.from("ticket_messages").insert({
    ticket_id: ticketId,
    sender_id: admin.id,
    body,
  });
  await svc
    .from("support_tickets")
    .update({ status: "pending" })
    .eq("id", ticketId);
  await svc.from("notifications").insert({
    user_id: ticket.user_id,
    title: "Support replied",
    body: "You have a new reply on your support ticket.",
    type: "info",
  });

  revalidatePath(`/admin/tickets/${ticketId}`);
  return null;
}

export async function setTicketStatusAction(
  ticketId: string,
  status: TicketStatus,
) {
  const admin = await requireAdmin();
  const svc = createServiceClient();
  await svc.from("support_tickets").update({ status }).eq("id", ticketId);
  await audit("admin.ticket_status", {
    actorId: admin.id,
    target: ticketId,
    metadata: { status },
  });
  revalidatePath(`/admin/tickets/${ticketId}`);
  revalidatePath("/admin/tickets");
}
