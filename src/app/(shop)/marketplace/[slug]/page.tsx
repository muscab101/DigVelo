import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Package, Zap, ShieldCheck, ArrowLeft, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getUser, isSupabaseConfigured } from "@/lib/auth";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PurchasePanel } from "@/components/shop/purchase-panel";

async function getProduct(slug: string) {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("product_listings")
    .select("*")
    .eq("slug", slug)
    .single();
  return data;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.description ?? undefined,
    openGraph: { images: product.image_url ? [product.image_url] : [] },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const user = await getUser();

  return (
    <div className="mx-auto max-w-5xl px-6 pb-20">
      <Link
        href="/marketplace"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to marketplace
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {/* Media */}
        <div>
          <Card glass className="gradient-border overflow-hidden">
            <div className="relative aspect-[4/3] bg-secondary/40">
              {product.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.image_url} alt={product.name} className="size-full object-cover" />
              ) : (
                <div className="flex size-full items-center justify-center">
                  <Package className="size-16 text-muted-foreground/40" />
                </div>
              )}
            </div>
          </Card>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Feature icon={Zap} label="Instant delivery" active={product.auto_delivery} />
            <Feature icon={ShieldCheck} label="Secure checkout" active />
            <Feature icon={Clock} label="24/7 support" active />
          </div>
        </div>

        {/* Info + purchase */}
        <div>
          {product.category_name && (
            <Badge variant="glass">{product.category_name}</Badge>
          )}
          <h1 className="mt-3 text-3xl font-bold tracking-tight">{product.name}</h1>
          <p className="mt-2 text-3xl font-bold text-gradient">
            {formatCurrency(Number(product.price))}
          </p>

          {product.description && (
            <p className="mt-4 whitespace-pre-wrap text-muted-foreground">
              {product.description}
            </p>
          )}

          <div className="mt-4 flex items-center gap-2 text-sm">
            <span
              className={
                product.stock > 0
                  ? "text-[hsl(var(--success))]"
                  : "text-destructive"
              }
            >
              ●
            </span>
            <span className="text-muted-foreground">
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </span>
          </div>

          <Card glass className="mt-6">
            <CardContent className="p-5">
              <PurchasePanel
                productId={product.id}
                price={Number(product.price)}
                maxStock={product.stock}
                isAuthed={Boolean(user)}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Feature({
  icon: Icon,
  label,
  active,
}: {
  icon: typeof Zap;
  label: string;
  active?: boolean;
}) {
  return (
    <div className="glass flex flex-col items-center gap-1.5 rounded-xl p-3 text-center">
      <Icon className={active ? "size-5 text-primary" : "size-5 text-muted-foreground"} />
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}
