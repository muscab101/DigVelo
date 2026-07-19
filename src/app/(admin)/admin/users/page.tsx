import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { UserActions } from "./user-actions";

export const metadata: Metadata = { title: "Users" };

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireAdmin();
  const { q } = await searchParams;
  const svc = createServiceClient();

  let query = svc
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  if (q) query = query.ilike("email", `%${q}%`);
  const { data: users } = await query;

  return (
    <Card glass className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-border/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-5 py-3 font-medium">User</th>
              <th className="px-5 py-3 font-medium">Balance</th>
              <th className="px-5 py-3 font-medium">Role</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Joined</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {(users ?? []).map((u) => (
              <tr key={u.id} className="hover:bg-secondary/30">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={u.full_name} email={u.email} src={u.avatar_url} className="size-8" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{u.full_name ?? "—"}</p>
                      <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 font-medium">{formatCurrency(Number(u.wallet_balance))}</td>
                <td className="px-5 py-3">
                  <Badge variant={u.role === "admin" ? "default" : "outline"} className="capitalize">
                    {u.role}
                  </Badge>
                </td>
                <td className="px-5 py-3">
                  {u.is_banned ? (
                    <Badge variant="destructive">Banned</Badge>
                  ) : (
                    <Badge variant="success">Active</Badge>
                  )}
                </td>
                <td className="px-5 py-3 text-muted-foreground">{formatDate(u.created_at)}</td>
                <td className="px-5 py-3 text-right">
                  <UserActions
                    userId={u.id}
                    banned={u.is_banned}
                    role={u.role}
                    name={u.full_name ?? u.email}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(!users || users.length === 0) && (
          <p className="py-12 text-center text-sm text-muted-foreground">No users found.</p>
        )}
      </div>
    </Card>
  );
}
