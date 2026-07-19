import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedCounter } from "@/components/dashboard/animated-counter";
import { TxnIcon } from "@/components/dashboard/txn-icon";
import { FundForm } from "./fund-form";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Wallet" };

export default async function WalletPage() {
  const profile = await requireUser();
  const supabase = await createClient();

  const { data: txns } = await supabase
    .from("wallet_transactions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      {/* Ledger */}
      <div className="space-y-6 lg:order-1">
        <Card glass className="gradient-border">
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Available balance</p>
            <AnimatedCounter
              value={profile.wallet_balance}
              className="mt-1 block text-4xl font-bold tracking-tight"
            />
          </CardContent>
        </Card>

        <Card glass>
          <CardHeader>
            <CardTitle>Transaction history</CardTitle>
          </CardHeader>
          <CardContent>
            {txns && txns.length > 0 ? (
              <ul className="divide-y divide-border/60">
                {txns.map((t) => {
                  const isCredit = t.type === "credit" || t.type === "refund";
                  return (
                    <li key={t.id} className="flex items-center gap-3 py-3">
                      <TxnIcon type={t.type} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium capitalize">
                          {t.description ?? t.type}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(t.created_at)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={cn(
                            "font-semibold",
                            isCredit
                              ? "text-[hsl(var(--success))]"
                              : "text-foreground",
                          )}
                        >
                          {isCredit ? "+" : "−"}
                          {formatCurrency(Number(t.amount))}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Bal {formatCurrency(Number(t.balance_after))}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="py-10 text-center text-sm text-muted-foreground">
                No transactions yet. Fund your wallet to get started.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Fund panel */}
      <div className="lg:order-2">
        <Card glass className="gradient-border lg:sticky lg:top-24">
          <CardHeader>
            <CardTitle>Fund your wallet</CardTitle>
          </CardHeader>
          <CardContent>
            <FundForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
