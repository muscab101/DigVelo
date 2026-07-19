"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Minus, Plus, ShoppingCart, CheckCircle2, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { RevealKeys } from "@/components/dashboard/reveal-keys";
import { formatCurrency } from "@/lib/utils";
import { purchaseAction, type PurchaseResult } from "@/app/(shop)/marketplace/actions";
import { toast } from "sonner";

export function PurchasePanel({
  productId,
  price,
  maxStock,
  isAuthed,
}: {
  productId: string;
  price: number;
  maxStock: number;
  isAuthed: boolean;
}) {
  const router = useRouter();
  const [qty, setQty] = React.useState(1);
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<PurchaseResult | null>(null);

  const soldOut = maxStock <= 0;
  const total = price * qty;

  async function buy() {
    if (!isAuthed) {
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setLoading(true);
    const res = await purchaseAction(productId, qty);
    setLoading(false);
    setResult(res);
    if (res.ok) {
      toast.success("Purchase complete!");
      router.refresh();
    } else if (!res.needsAuth) {
      toast.error(res.error);
    }
  }

  if (result?.ok) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-2xl border border-[hsl(var(--success)/0.3)] bg-[hsl(var(--success)/0.08)] p-5"
      >
        <div className="flex items-center gap-2 text-[hsl(var(--success))]">
          <CheckCircle2 className="size-5" />
          <p className="font-semibold">Order complete</p>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          New wallet balance: {formatCurrency(result.balance)}
        </p>
        {result.keys.length > 0 && <RevealKeys keys={result.keys} />}
        <Button variant="outline" className="mt-4 w-full" asChild>
          <Link href="/dashboard/orders">View in orders</Link>
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      {!soldOut && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Quantity</span>
          <div className="flex items-center gap-3">
            <Button
              variant="glass"
              size="icon"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1}
              aria-label="Decrease"
            >
              <Minus className="size-4" />
            </Button>
            <span className="w-8 text-center font-semibold">{qty}</span>
            <Button
              variant="glass"
              size="icon"
              onClick={() => setQty((q) => Math.min(maxStock, q + 1))}
              disabled={qty >= maxStock}
              aria-label="Increase"
            >
              <Plus className="size-4" />
            </Button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-border/60 pt-4">
        <span className="text-sm text-muted-foreground">Total</span>
        <span className="text-2xl font-bold text-gradient">{formatCurrency(total)}</span>
      </div>

      <Button
        variant="gradient"
        size="lg"
        className="w-full"
        onClick={buy}
        disabled={loading || soldOut}
      >
        {loading ? (
          <>
            <Spinner /> Processing…
          </>
        ) : soldOut ? (
          "Sold out"
        ) : (
          <>
            <ShoppingCart className="size-4" /> Buy now
          </>
        )}
      </Button>

      {result && !result.ok && result.needsFunds && (
        <Button variant="outline" className="w-full" asChild>
          <Link href="/dashboard/wallet">
            <Wallet className="size-4" /> Fund your wallet
          </Link>
        </Button>
      )}
      <p className="text-center text-xs text-muted-foreground">
        Instant delivery · debited from your wallet balance
      </p>
    </div>
  );
}
