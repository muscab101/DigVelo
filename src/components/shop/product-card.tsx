"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Package, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  price: number;
  image_url: string | null;
  status: string;
  auto_delivery: boolean;
  stock: number;
  category?: string | null;
};

export function ProductCard({ product, index = 0 }: { product: ProductCardData; index?: number }) {
  const soldOut = product.status === "sold_out" || product.stock <= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index, 8) * 0.04 }}
    >
      <Link href={`/marketplace/${product.slug}`}>
        <Card
          glass
          className="group gradient-border h-full overflow-hidden transition-transform duration-300 hover:-translate-y-1"
        >
          <div className="relative aspect-[16/10] overflow-hidden bg-secondary/40">
            {product.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.image_url}
                alt={product.name}
                className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex size-full items-center justify-center">
                <Package className="size-10 text-muted-foreground/40" />
              </div>
            )}
            <div className="absolute left-3 top-3 flex gap-1.5">
              {product.auto_delivery && (
                <Badge variant="glass" className="text-[10px]">
                  <Zap className="size-3 text-accent" /> Instant
                </Badge>
              )}
              {soldOut && <Badge variant="destructive" className="text-[10px]">Sold out</Badge>}
            </div>
          </div>
          <div className="p-4">
            {product.category && (
              <p className="text-xs text-muted-foreground">{product.category}</p>
            )}
            <h3 className="mt-0.5 line-clamp-1 font-semibold">{product.name}</h3>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-lg font-bold text-gradient">
                {formatCurrency(product.price)}
              </span>
              {!soldOut && (
                <span className="text-xs text-muted-foreground">
                  {product.stock} in stock
                </span>
              )}
            </div>
          </div>
        </Card>
      </Link>
    </motion.div>
  );
}
