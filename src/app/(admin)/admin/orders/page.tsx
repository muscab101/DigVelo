import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { OrderStatusBadge } from "@/components/dashboard/order-status-badge";
import { RefundButton } from "./refund-button";

export const metadata: Metadata = { title: "Orders" };

export default async function AdminOrdersPage() {
  await requireAdmin();
  const svc = createServiceClient();
  const { data: orders } = await svc
    .from("orders")
    .select("id, total, quantity, status, created_at, profiles(email), products(name)")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <Card glass className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-border/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-5 py-3 font-medium">Order</th>
              <th className="px-5 py-3 font-medium">Buyer</th>
              <th className="px-5 py-3 font-medium">Product</th>
              <th className="px-5 py-3 font-medium">Total</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Date</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {(orders ?? []).map((o) => {
              const buyer = o.profiles as unknown as { email: string } | null;
              const product = o.products as unknown as { name: string } | null;
              return (
                <tr key={o.id} className="hover:bg-secondary/30">
                  <td className="px-5 py-3 font-mono text-xs">#{o.id.slice(0, 8)}</td>
                  <td className="px-5 py-3 text-muted-foreground">{buyer?.email ?? "—"}</td>
                  <td className="px-5 py-3">{product?.name ?? "—"}</td>
                  <td className="px-5 py-3 font-medium">{formatCurrency(Number(o.total))}</td>
                  <td className="px-5 py-3"><OrderStatusBadge status={o.status} /></td>
                  <td className="px-5 py-3 text-muted-foreground">{formatDate(o.created_at)}</td>
                  <td className="px-5 py-3 text-right">
                    {o.status === "completed" && <RefundButton orderId={o.id} />}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {(!orders || orders.length === 0) && (
          <p className="py-12 text-center text-sm text-muted-foreground">No orders yet.</p>
        )}
      </div>
    </Card>
  );
}
