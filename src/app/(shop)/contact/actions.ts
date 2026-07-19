"use server";

import { getUser } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { rateLimitByIp } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/validations";
import { audit } from "@/lib/audit";

export type ContactState = { error?: string; success?: string } | null;

export async function contactAction(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const limit = await rateLimitByIp("contact", 4, 300_000);
  if (!limit.success)
    return { error: "Too many messages. Please try again later." };

  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
    company: formData.get("company"), // honeypot
  });
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  // Honeypot tripped → silently succeed.
  if (parsed.data.company) return { success: "Thanks! We'll be in touch." };

  const user = await getUser();
  // If signed in, open a support ticket so it lands in the admin queue.
  if (user) {
    const svc = createServiceClient();
    const { data: ticket } = await svc
      .from("support_tickets")
      .insert({ user_id: user.id, subject: `Contact: ${parsed.data.name}` })
      .select("id")
      .single();
    if (ticket) {
      await svc.from("ticket_messages").insert({
        ticket_id: ticket.id,
        sender_id: user.id,
        body: parsed.data.message,
      });
    }
  }

  await audit("contact.submitted", {
    actorId: user?.id ?? null,
    metadata: { email: parsed.data.email },
  });

  // NOTE: wire an email provider (Resend/Postmark) here to notify support.
  return {
    success: "Thanks for reaching out! Our team will get back to you soon.",
  };
}
