import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderStatusBadge } from "@/components/dashboard/order-status-badge";
import { AdminReply } from "./reply";

export default async function AdminTicketThread({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = await requireAdmin();
  const svc = createServiceClient();

  const { data: ticket } = await svc
    .from("support_tickets")
    .select("*, profiles(email)")
    .eq("id", id)
    .single();
  if (!ticket) notFound();

  const { data: messages } = await svc
    .from("ticket_messages")
    .select("*")
    .eq("ticket_id", id)
    .order("created_at", { ascending: true });

  const user = ticket.profiles as unknown as { email: string } | null;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link
        href="/admin/tickets"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> All tickets
      </Link>

      <Card glass>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>{ticket.subject}</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              {user?.email} · {ticket.priority} priority
            </p>
          </div>
          <OrderStatusBadge status={ticket.status} />
        </CardHeader>
        <CardContent className="space-y-3">
          {(messages ?? []).map((m) => {
            const fromAdmin = m.sender_id === admin.id;
            return (
              <div key={m.id} className={cn("flex", fromAdmin ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm",
                    fromAdmin ? "bg-primary text-primary-foreground" : "glass",
                  )}
                >
                  <p className="whitespace-pre-wrap">{m.body}</p>
                  <p className={cn("mt-1 text-[10px]", fromAdmin ? "text-primary-foreground/70" : "text-muted-foreground")}>
                    {fromAdmin ? "You" : "Customer"} · {formatDate(m.created_at)}
                  </p>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <AdminReply ticketId={ticket.id} />
    </div>
  );
}
