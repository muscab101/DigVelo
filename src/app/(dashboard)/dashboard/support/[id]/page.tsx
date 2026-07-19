import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderStatusBadge } from "@/components/dashboard/order-status-badge";
import { ReplyForm } from "./reply-form";

export default async function TicketThread({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await requireUser();
  const supabase = await createClient();

  const { data: ticket } = await supabase
    .from("support_tickets")
    .select("*")
    .eq("id", id)
    .single();
  if (!ticket) notFound();

  const { data: messages } = await supabase
    .from("ticket_messages")
    .select("*")
    .eq("ticket_id", id)
    .order("created_at", { ascending: true });

  const closed = ticket.status === "closed";

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link
        href="/dashboard/support"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to tickets
      </Link>

      <Card glass>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>{ticket.subject}</CardTitle>
          <OrderStatusBadge status={ticket.status} />
        </CardHeader>
        <CardContent className="space-y-3">
          {(messages ?? []).map((m) => {
            const mine = m.sender_id === profile.id;
            return (
              <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm",
                    mine
                      ? "bg-primary text-primary-foreground"
                      : "glass",
                  )}
                >
                  <p className="whitespace-pre-wrap">{m.body}</p>
                  <p className={cn("mt-1 text-[10px]", mine ? "text-primary-foreground/70" : "text-muted-foreground")}>
                    {formatDate(m.created_at)}
                  </p>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {closed ? (
        <p className="text-center text-sm text-muted-foreground">
          This ticket is closed.
        </p>
      ) : (
        <ReplyForm ticketId={ticket.id} />
      )}
    </div>
  );
}
