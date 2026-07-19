import type { Metadata } from "next";
import { Bell, CheckCheck, Info, CheckCircle2, AlertTriangle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { timeAgo } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { markAllReadAction } from "./actions";

export const metadata: Metadata = { title: "Notifications" };

const typeIcon: Record<string, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
};

export default async function NotificationsPage() {
  await requireUser();
  const supabase = await createClient();
  const { data: items } = await supabase
    .from("notifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  const hasUnread = (items ?? []).some((n) => !n.is_read);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {hasUnread && (
        <form action={markAllReadAction} className="flex justify-end">
          <Button type="submit" variant="glass" size="sm">
            <CheckCheck className="size-4" /> Mark all as read
          </Button>
        </form>
      )}

      {items && items.length > 0 ? (
        <ul className="space-y-2">
          {items.map((n) => {
            const Icon = typeIcon[n.type] ?? Info;
            return (
              <li key={n.id}>
                <Card glass className={cn(!n.is_read && "ring-1 ring-primary/25")}>
                  <CardContent className="flex gap-3 p-4">
                    <Icon
                      className={cn(
                        "mt-0.5 size-5 shrink-0",
                        n.type === "success"
                          ? "text-[hsl(var(--success))]"
                          : n.type === "warning"
                            ? "text-[hsl(var(--warning))]"
                            : "text-primary",
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium">{n.title}</p>
                        {!n.is_read && <span className="size-2 shrink-0 rounded-full bg-primary" />}
                      </div>
                      {n.body && <p className="mt-0.5 text-sm text-muted-foreground">{n.body}</p>}
                      <p className="mt-1 text-xs text-muted-foreground">{timeAgo(n.created_at)}</p>
                    </div>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      ) : (
        <Card glass className="text-center">
          <CardContent className="p-10">
            <Bell className="mx-auto size-12 text-muted-foreground" />
            <p className="mt-4 text-sm text-muted-foreground">You&apos;re all caught up.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
