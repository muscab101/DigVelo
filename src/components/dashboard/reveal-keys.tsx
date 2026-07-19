"use client";

import * as React from "react";
import { Eye, EyeOff, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function RevealKeys({ keys }: { keys: string[] }) {
  const [revealed, setRevealed] = React.useState(false);
  const [copied, setCopied] = React.useState<number | null>(null);

  async function copy(value: string, i: number) {
    await navigator.clipboard.writeText(value);
    setCopied(i);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <div className="mt-4 rounded-xl border border-border/60 bg-secondary/30 p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">
          Delivered {keys.length === 1 ? "key" : `keys (${keys.length})`}
        </p>
        <Button variant="ghost" size="sm" onClick={() => setRevealed((v) => !v)}>
          {revealed ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          {revealed ? "Hide" : "Reveal"}
        </Button>
      </div>
      <ul className="mt-3 space-y-2">
        {keys.map((k, i) => (
          <li
            key={i}
            className="flex items-center justify-between gap-2 rounded-lg bg-background/60 px-3 py-2 font-mono text-sm"
          >
            <span className="truncate">{revealed ? k : "•".repeat(Math.min(k.length, 24))}</span>
            <button
              type="button"
              onClick={() => copy(k, i)}
              className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Copy"
            >
              {copied === i ? <Check className="size-4 text-[hsl(var(--success))]" /> : <Copy className="size-4" />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
