"use client";

import { useActionState } from "react";
import { updateProfileAction, type SettingsState } from "./actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";
import { FormAlert } from "@/components/ui/alert";

export function SettingsForm({
  fullName,
  email,
}: {
  fullName: string;
  email: string;
}) {
  const [state, formAction] = useActionState<SettingsState, FormData>(
    updateProfileAction,
    null,
  );

  return (
    <form action={formAction} className="grid gap-4">
      <FormAlert message={state?.error} />
      <FormAlert message={state?.success} variant="success" />
      <div className="grid gap-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input id="fullName" name="fullName" defaultValue={fullName} required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={email} disabled />
        <p className="text-xs text-muted-foreground">
          Email changes are managed through account verification.
        </p>
      </div>
      <SubmitButton variant="gradient" className="w-fit" pendingText="Saving…">
        Save changes
      </SubmitButton>
    </form>
  );
}
