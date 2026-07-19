"use client";

import { useActionState, useState } from "react";
import { resetPasswordAction, type ActionState } from "@/app/(auth)/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";
import { FormAlert } from "@/components/ui/alert";
import { PasswordStrength } from "@/components/auth/password-strength";

export function ResetForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(
    resetPasswordAction,
    null,
  );
  const [password, setPassword] = useState("");

  return (
    <form action={formAction} className="grid gap-4">
      <FormAlert message={state?.error} />
      <div className="grid gap-2">
        <Label htmlFor="password">New password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <PasswordStrength value={password} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="confirmPassword">Confirm new password</Label>
        <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" placeholder="••••••••" required />
      </div>
      <SubmitButton variant="gradient" className="w-full" pendingText="Updating…">
        Update password
      </SubmitButton>
    </form>
  );
}
