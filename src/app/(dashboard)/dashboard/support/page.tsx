import Link from "next/link";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { timeAgo } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderStatusBadge } from "@/components/dashboard/order-status-badge";
import { NewTicketForm } from "./new-ticket";

export const metadata: Metadata = { title: "Support" };

export default async function SupportPage() {
  await requireUser();
  const supabase = await createClient();
  const { data: tickets } = await supabase
    .from("support_tickets")
    .select("*")
    .order("updated_at", { ascending: false });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <Card glass className="lg:order-1">
        <CardHeader>
          <CardTitle>Your tickets</CardTitle>
        </CardHeader>
        <CardContent>
          {tickets && tickets.length > 0 ? (
            <ul className="divide-y divide-border/60">
              {tickets.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/dashboard/support/${t.id}`}
                    className="flex items-center justify-between gap-3 py-3 transition-colors hover:text-primary"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{t.subject}</p>
                      <p className="text-xs text-muted-foreground">
                        Updated {timeAgo(t.updated_at)} · {t.priority} priority
                      </p>
                    </div>
                    <OrderStatusBadge status={t.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No tickets yet. Open one and we&apos;ll help you out.
            </p>
          )}
        </CardContent>
      </Card>

      <Card glass className="gradient-border lg:order-2">
        <CardHeader>
          <CardTitle>New ticket</CardTitle>
        </CardHeader>
        <CardContent>
          <NewTicketForm />
        </CardContent>
      </Card>
    </div>
  );
}
