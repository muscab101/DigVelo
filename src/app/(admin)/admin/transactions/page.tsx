import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Transactions" };

const typeVariant: Record<string, "success" | "destructive" | "accent" | "default"> = {
  credit: "success",
  debit: "destructive",
  refund: "accent",
  adjustment: "default",
};

export default async function AdminTransactionsPage() {
  await requireAdmin();
  const svc = createServiceClient();
  const { data: txns } = await svc
    .from("wallet_transactions")
    .select("*, profiles(email)")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <Card glass className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-border/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-5 py-3 font-medium">User</th>
              <th className="px-5 py-3 font-medium">Type</th>
              <th className="px-5 py-3 font-medium">Amount</th>
              <th className="px-5 py-3 font-medium">Balance after</th>
              <th className="px-5 py-3 font-medium">Description</th>
              <th className="px-5 py-3 font-medium">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {(txns ?? []).map((t) => {
              const user = t.profiles as unknown as { email: string } | null;
              return (
                <tr key={t.id} className="hover:bg-secondary/30">
                  <td className="px-5 py-3 text-muted-foreground">{user?.email ?? "—"}</td>
                  <td className="px-5 py-3">
                    <Badge variant={typeVariant[t.type] ?? "default"} className="capitalize">
                      {t.type}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 font-medium">{formatCurrency(Number(t.amount))}</td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {formatCurrency(Number(t.balance_after))}
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{t.description ?? "—"}</td>
                  <td className="px-5 py-3 text-muted-foreground">{formatDate(t.created_at)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {(!txns || txns.length === 0) && (
          <p className="py-12 text-center text-sm text-muted-foreground">No transactions yet.</p>
        )}
      </div>
    </Card>
  );
}
