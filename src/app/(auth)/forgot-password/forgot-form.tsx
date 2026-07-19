"use client";

import { useActionState } from "react";
import { forgotPasswordAction, type ActionState } from "@/app/(auth)/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";
import { FormAlert } from "@/components/ui/alert";

export function ForgotForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(
    forgotPasswordAction,
    null,
  );

  return (
    <form action={formAction} className="grid gap-4">
      <FormAlert message={state?.error} />
      <FormAlert message={state?.success} variant="success" />
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
      </div>
      <SubmitButton variant="gradient" className="w-full" pendingText="Sending…">
        Send reset link
      </SubmitButton>
    </form>
  );
}
