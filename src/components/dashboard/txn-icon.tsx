import { ArrowDownLeft, ArrowUpRight, RotateCcw, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TxnType } from "@/lib/supabase/types";

export function TxnIcon({ type }: { type: TxnType }) {
  const map = {
    credit: { Icon: ArrowDownLeft, cls: "bg-[hsl(var(--success)/0.12)] text-[hsl(var(--success))]" },
    debit: { Icon: ArrowUpRight, cls: "bg-destructive/12 text-destructive" },
    refund: { Icon: RotateCcw, cls: "bg-accent/12 text-accent" },
    adjustment: { Icon: SlidersHorizontal, cls: "bg-primary/12 text-primary" },
  } as const;
  const { Icon, cls } = map[type];
  return (
    <span className={cn("flex size-9 items-center justify-center rounded-lg", cls)}>
      <Icon className="size-4" />
    </span>
  );
}
