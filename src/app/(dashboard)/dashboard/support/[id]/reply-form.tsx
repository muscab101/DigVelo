"use client";

import { useActionState, useRef, useEffect } from "react";
import { replyTicketAction, type TicketState } from "../actions";
import { SubmitButton } from "@/components/submit-button";
import { FormAlert } from "@/components/ui/alert";

export function ReplyForm({ ticketId }: { ticketId: string }) {
  const [state, formAction] = useActionState<TicketState, FormData>(
    replyTicketAction,
    null,
  );
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state === null) ref.current?.reset();
  }, [state]);

  return (
    <form ref={ref} action={formAction} className="space-y-2">
      <FormAlert message={state?.error} />
      <input type="hidden" name="ticketId" value={ticketId} />
      <textarea
        name="body"
        rows={3}
        placeholder="Type your reply…"
        className="w-full rounded-xl border border-input bg-background/50 p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        required
      />
      <div className="flex justify-end">
        <SubmitButton variant="gradient" size="sm" pendingText="Sending…">
          Send reply
        </SubmitButton>
      </div>
    </form>
  );
}
