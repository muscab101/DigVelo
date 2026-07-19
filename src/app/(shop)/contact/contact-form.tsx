"use client";

import { useActionState } from "react";
import { contactAction, type ContactState } from "./actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";
import { FormAlert } from "@/components/ui/alert";

export function ContactForm() {
  const [state, formAction] = useActionState<ContactState, FormData>(
    contactAction,
    null,
  );

  return (
    <form action={formAction} className="grid gap-4">
      <FormAlert message={state?.error} />
      <FormAlert message={state?.success} variant="success" />
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="message">Message</Label>
        <textarea
          id="message"
          name="message"
          rows={5}
          className="rounded-lg border border-input bg-background/50 p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          required
        />
      </div>
      <SubmitButton variant="gradient" className="w-fit" pendingText="Sending…">
        Send message
      </SubmitButton>
    </form>
  );
}
