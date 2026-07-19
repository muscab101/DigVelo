import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { timeAgo } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { OrderStatusBadge } from "@/components/dashboard/order-status-badge";

export const metadata: Metadata = { title: "Tickets" };

export default async function AdminTicketsPage() {
  await requireAdmin();
  const svc = createServiceClient();
  const { data: tickets } = await svc
    .from("support_tickets")
    .select("*, profiles(email)")
    .order("updated_at", { ascending: false })
    .limit(200);

  return (
    <Card glass className="overflow-hidden">
      <div className="divide-y divide-border/50">
        {(tickets ?? []).map((t) => {
          const user = t.profiles as unknown as { email: string } | null;
          return (
            <Link
              key={t.id}
              href={`/admin/tickets/${t.id}`}
              className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-secondary/30"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{t.subject}</p>
                <p className="text-xs text-muted-foreground">
                  {user?.email} · updated {timeAgo(t.updated_at)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="capitalize">{t.priority}</Badge>
                <OrderStatusBadge status={t.status} />
              </div>
            </Link>
          );
        })}
        {(!tickets || tickets.length === 0) && (
          <p className="py-12 text-center text-sm text-muted-foreground">No tickets.</p>
        )}
      </div>
    </Card>
  );
}
