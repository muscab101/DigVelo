import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ProductFormDialog,
  StockDialog,
  DeleteProductButton,
} from "./product-dialogs";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage() {
  await requireAdmin();
  const svc = createServiceClient();

  const [{ data: products }, { data: categories }, { data: stockRows }] =
    await Promise.all([
      svc.from("products").select("*").order("created_at", { ascending: false }),
      svc.from("categories").select("id, name").order("name"),
      svc.from("product_stock").select("product_id").eq("is_sold", false),
    ]);

  const stockByProduct = new Map<string, number>();
  for (const s of stockRows ?? [])
    stockByProduct.set(s.product_id, (stockByProduct.get(s.product_id) ?? 0) + 1);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {products?.length ?? 0} product{products?.length === 1 ? "" : "s"}
        </p>
        <ProductFormDialog categories={categories ?? []} />
      </div>

      <Card glass className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 font-medium">Price</th>
                <th className="px-5 py-3 font-medium">Stock</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {(products ?? []).map((p) => (
                <tr key={p.id} className="hover:bg-secondary/30">
                  <td className="px-5 py-3">
                    <p className="font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">/{p.slug}</p>
                  </td>
                  <td className="px-5 py-3 font-medium">{formatCurrency(Number(p.price))}</td>
                  <td className="px-5 py-3">{stockByProduct.get(p.id) ?? 0}</td>
                  <td className="px-5 py-3">
                    <Badge
                      variant={
                        p.status === "active"
                          ? "success"
                          : p.status === "sold_out"
                            ? "warning"
                            : "outline"
                      }
                      className="capitalize"
                    >
                      {p.status.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <StockDialog productId={p.id} productName={p.name} />
                      <ProductFormDialog categories={categories ?? []} product={p} />
                      <DeleteProductButton id={p.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!products || products.length === 0) && (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No products yet. Add your first one.
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
