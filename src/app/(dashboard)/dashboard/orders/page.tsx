import Link from "next/link";
import type { Metadata } from "next";
import { ShoppingBag } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/dashboard/order-status-badge";
import { RevealKeys } from "@/components/dashboard/reveal-keys";

export const metadata: Metadata = { title: "Orders" };

export default async function OrdersPage() {
  await requireUser();
  const supabase = await createClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("id, total, quantity, status, created_at, products(name), order_items(content)")
    .order("created_at", { ascending: false });

  if (!orders || orders.length === 0) {
    return (
      <Card glass className="mx-auto max-w-md text-center">
        <CardContent className="p-10">
          <ShoppingBag className="mx-auto size-12 text-muted-foreground" />
          <h2 className="mt-4 text-lg font-semibold">No orders yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your purchases and delivered keys will appear here.
          </p>
          <Button variant="gradient" className="mt-6" asChild>
            <Link href="/marketplace">Browse marketplace</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((o) => {
        const product = o.products as unknown as { name: string } | null;
        const items = (o.order_items as unknown as { content: string }[]) ?? [];
        return (
          <Card key={o.id} glass>
            <CardContent className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{product?.name ?? "Product"}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(o.created_at)} · Qty {o.quantity} · #{o.id.slice(0, 8)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={o.status} />
                  <span className="font-semibold">{formatCurrency(Number(o.total))}</span>
                </div>
              </div>
              {o.status === "completed" && items.length > 0 && (
                <RevealKeys keys={items.map((i) => i.content)} />
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
