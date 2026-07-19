import Link from "next/link";
import { ShoppingBag, Wallet, TrendingDown, Store, ArrowRight } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatCard } from "@/components/dashboard/stat-card";
import { AnimatedCounter } from "@/components/dashboard/animated-counter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/dashboard/order-status-badge";

export default async function DashboardOverview() {
  const profile = await requireUser();
  const supabase = await createClient();

  const [{ count: orderCount }, { data: spentRows }, { data: recentOrders }] =
    await Promise.all([
      supabase.from("orders").select("id", { count: "exact", head: true }),
      supabase.from("orders").select("total").eq("status", "completed"),
      supabase
        .from("orders")
        .select("id, total, status, created_at, products(name)")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  const totalSpent = (spentRows ?? []).reduce((s, r) => s + Number(r.total), 0);

  return (
    <div className="space-y-6">
      {/* Welcome + wallet hero */}
      <Card glass className="gradient-border overflow-hidden">
        <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">
              Welcome back{profile.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""} 👋
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Your wallet balance</p>
            <AnimatedCounter
              value={profile.wallet_balance}
              className="mt-1 block text-4xl font-bold tracking-tight sm:text-5xl"
            />
          </div>
          <div className="flex gap-2">
            <Button variant="gradient" asChild>
              <Link href="/dashboard/wallet">
                <Wallet className="size-4" /> Fund wallet
              </Link>
            </Button>
            <Button variant="glass" asChild>
              <Link href="/marketplace">
                <Store className="size-4" /> Shop
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Wallet balance"
          value={formatCurrency(profile.wallet_balance)}
          icon={Wallet}
          accent="primary"
        />
        <StatCard
          label="Total orders"
          value={orderCount ?? 0}
          icon={ShoppingBag}
          accent="accent"
        />
        <StatCard
          label="Total spent"
          value={formatCurrency(totalSpent)}
          icon={TrendingDown}
          accent="success"
        />
      </div>

      {/* Recent orders */}
      <Card glass>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Recent orders</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/orders">
              View all <ArrowRight className="size-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentOrders && recentOrders.length > 0 ? (
            <ul className="divide-y divide-border/60">
              {recentOrders.map((o) => {
                const product = o.products as unknown as { name: string } | null;
                return (
                  <li key={o.id} className="flex items-center justify-between py-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{product?.name ?? "Product"}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(o.created_at)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <OrderStatusBadge status={o.status} />
                      <span className="font-semibold">{formatCurrency(Number(o.total))}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="py-10 text-center">
              <p className="text-sm text-muted-foreground">No orders yet.</p>
              <Button variant="gradient" size="sm" className="mt-4" asChild>
                <Link href="/marketplace">Browse marketplace</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
