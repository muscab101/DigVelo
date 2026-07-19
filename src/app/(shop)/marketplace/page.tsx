import type { Metadata } from "next";
import { PackageOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/auth";
import { Filters } from "@/components/shop/filters";
import { ProductCard, type ProductCardData } from "@/components/shop/product-card";

export const metadata: Metadata = {
  title: "Marketplace",
  description: "Browse verified digital products with instant delivery.",
};

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; sort?: string }>;
}) {
  const { category, q, sort } = await searchParams;

  let products: ProductCardData[] = [];
  let categories: { name: string; slug: string }[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();

    let query = supabase.from("product_listings").select("*");
    if (category) query = query.eq("category_slug", category);
    if (q) query = query.ilike("name", `%${q}%`);
    query =
      sort === "price_asc"
        ? query.order("price", { ascending: true })
        : sort === "price_desc"
          ? query.order("price", { ascending: false })
          : query.order("featured", { ascending: false }).order("created_at", { ascending: false });

    const [{ data: rows }, { data: cats }] = await Promise.all([
      query.limit(60),
      supabase.from("categories").select("name, slug").order("sort_order"),
    ]);

    products = (rows ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      price: Number(r.price),
      image_url: r.image_url,
      status: r.status,
      auto_delivery: r.auto_delivery,
      stock: r.stock,
      category: r.category_name,
    }));
    categories = cats ?? [];
  }

  return (
    <div className="mx-auto max-w-6xl px-6 pb-20">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Digital <span className="text-gradient">Marketplace</span>
        </h1>
        <p className="mt-2 text-muted-foreground">
          Verified products, instant automated delivery, wallet checkout.
        </p>
      </div>

      <Filters categories={categories} />

      <div className="mt-8">
        {products.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center py-20 text-center">
            <PackageOpen className="size-14 text-muted-foreground/40" />
            <p className="mt-4 text-lg font-medium">No products found</p>
            <p className="text-sm text-muted-foreground">
              {isSupabaseConfigured()
                ? "Try a different search or category."
                : "Connect Supabase and add products to populate the marketplace."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
