"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { rateLimitByIp } from "@/lib/rate-limit";
import { ticketSchema, ticketReplySchema } from "@/lib/validations";

export type TicketState = { error?: string } | null;

export async function createTicketAction(
  _prev: TicketState,
  formData: FormData,
): Promise<TicketState> {
  const profile = await requireUser();
  const limit = await rateLimitByIp("ticket", 5, 300_000);
  if (!limit.success) return { error: "Too many tickets. Please wait a while." };

  const parsed = ticketSchema.safeParse({
    subject: formData.get("subject"),
    message: formData.get("message"),
    priority: formData.get("priority") ?? "medium",
  });
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const supabase = await createClient();
  const { data: ticket, error } = await supabase
    .from("support_tickets")
    .insert({
      user_id: profile.id,
      subject: parsed.data.subject,
      priority: parsed.data.priority,
    })
    .select("id")
    .single();
  if (error || !ticket) return { error: "Could not create ticket." };

  await supabase.from("ticket_messages").insert({
    ticket_id: ticket.id,
    sender_id: profile.id,
    body: parsed.data.message,
  });

  redirect(`/dashboard/support/${ticket.id}`);
}

export async function replyTicketAction(
  _prev: TicketState,
  formData: FormData,
): Promise<TicketState> {
  const profile = await requireUser();
  const parsed = ticketReplySchema.safeParse({
    ticketId: formData.get("ticketId"),
    body: formData.get("body"),
  });
  if (!parsed.success) return { error: "Enter a message." };

  const supabase = await createClient();
  const { error } = await supabase.from("ticket_messages").insert({
    ticket_id: parsed.data.ticketId,
    sender_id: profile.id,
    body: parsed.data.body,
  });
  if (error) return { error: "Could not send message." };

  // Reopen if the user replies to a resolved ticket.
  await supabase
    .from("support_tickets")
    .update({ status: "open" })
    .eq("id", parsed.data.ticketId)
    .eq("user_id", profile.id);

  revalidatePath(`/dashboard/support/${parsed.data.ticketId}`);
  return null;
}
