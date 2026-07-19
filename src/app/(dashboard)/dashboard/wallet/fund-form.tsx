"use client";

import { useActionState, useState } from "react";
import { fundWalletAction, type WalletState } from "./actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/submit-button";
import { FormAlert } from "@/components/ui/alert";
import { formatCurrency } from "@/lib/utils";

const presets = [1000, 2000, 5000, 10000];

export function FundForm() {
  const [state, formAction] = useActionState<WalletState, FormData>(
    fundWalletAction,
    null,
  );
  const [amount, setAmount] = useState("");

  return (
    <form action={formAction} className="grid gap-4">
      <FormAlert message={state?.error} />
      <div className="grid gap-2">
        <Label htmlFor="amount">Amount (₦)</Label>
        <Input
          id="amount"
          name="amount"
          type="number"
          min={100}
          step={100}
          inputMode="numeric"
          placeholder="Enter amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <Button
            key={p}
            type="button"
            variant="glass"
            size="sm"
            onClick={() => setAmount(String(p))}
          >
            {formatCurrency(p)}
          </Button>
        ))}
      </div>
      <SubmitButton variant="gradient" className="w-full" pendingText="Redirecting to Paystack…">
        Fund wallet
      </SubmitButton>
      <p className="text-center text-xs text-muted-foreground">
        Secured by Paystack · you&apos;ll be redirected to complete payment
      </p>
    </form>
  );
}
