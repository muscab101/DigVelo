"use client";

import { useActionState } from "react";
import { createTicketAction, type TicketState } from "./actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";
import { FormAlert } from "@/components/ui/alert";

export function NewTicketForm() {
  const [state, formAction] = useActionState<TicketState, FormData>(
    createTicketAction,
    null,
  );

  return (
    <form action={formAction} className="grid gap-4">
      <FormAlert message={state?.error} />
      <div className="grid gap-2">
        <Label htmlFor="subject">Subject</Label>
        <Input id="subject" name="subject" placeholder="What do you need help with?" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="priority">Priority</Label>
        <select
          id="priority"
          name="priority"
          defaultValue="medium"
          className="h-10 rounded-lg border border-input bg-background/50 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="message">Message</Label>
        <textarea
          id="message"
          name="message"
          rows={4}
          placeholder="Describe your issue in detail…"
          className="rounded-lg border border-input bg-background/50 p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          required
        />
      </div>
      <SubmitButton variant="gradient" className="w-fit" pendingText="Creating…">
        Create ticket
      </SubmitButton>
    </form>
  );
}
