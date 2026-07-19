import type { Metadata } from "next";
import { Users, ShoppingBag, DollarSign, Boxes } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RevenueChart } from "@/components/admin/revenue-chart";

export const metadata: Metadata = { title: "Admin analytics" };

export default async function AdminDashboard() {
  await requireAdmin();
  const svc = createServiceClient();

  const [
    { count: userCount },
    { count: orderCount },
    { count: productCount },
    { data: completedOrders },
  ] = await Promise.all([
    svc.from("profiles").select("id", { count: "exact", head: true }),
    svc.from("orders").select("id", { count: "exact", head: true }),
    svc.from("products").select("id", { count: "exact", head: true }),
    svc
      .from("orders")
      .select("total, created_at")
      .eq("status", "completed")
      .gte(
        "created_at",
        new Date(Date.now() - 14 * 86400_000).toISOString(),
      ),
  ]);

  const revenue = (completedOrders ?? []).reduce((s, o) => s + Number(o.total), 0);

  // Build a 14-day revenue series.
  const days: { date: string; revenue: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400_000);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en", { month: "short", day: "numeric" });
    const dayRevenue = (completedOrders ?? [])
      .filter((o) => o.created_at.slice(0, 10) === key)
      .reduce((s, o) => s + Number(o.total), 0);
    days.push({ date: label, revenue: dayRevenue });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total users" value={userCount ?? 0} icon={Users} accent="primary" />
        <StatCard label="Total orders" value={orderCount ?? 0} icon={ShoppingBag} accent="accent" />
        <StatCard label="Products" value={productCount ?? 0} icon={Boxes} accent="warning" />
        <StatCard
          label="Revenue (14d)"
          value={formatCurrency(revenue)}
          icon={DollarSign}
          accent="success"
        />
      </div>

      <Card glass>
        <CardHeader>
          <CardTitle>Revenue — last 14 days</CardTitle>
        </CardHeader>
        <CardContent>
          <RevenueChart data={days} />
        </CardContent>
      </Card>
    </div>
  );
}
