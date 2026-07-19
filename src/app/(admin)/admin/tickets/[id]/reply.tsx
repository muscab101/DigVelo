"use client";

import { useActionState, useRef, useEffect } from "react";
import { CheckCircle2, Lock } from "lucide-react";
import { adminReplyAction, setTicketStatusAction, type AdminReplyState } from "../actions";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/submit-button";
import { FormAlert } from "@/components/ui/alert";
import { toast } from "sonner";

export function AdminReply({ ticketId }: { ticketId: string }) {
  const [state, formAction] = useActionState<AdminReplyState, FormData>(
    adminReplyAction,
    null,
  );
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state === null) ref.current?.reset();
  }, [state]);

  return (
    <div className="space-y-3">
      <form ref={ref} action={formAction} className="space-y-2">
        <FormAlert message={state?.error} />
        <input type="hidden" name="ticketId" value={ticketId} />
        <textarea
          name="body"
          rows={3}
          placeholder="Reply to the customer…"
          className="w-full rounded-xl border border-input bg-background/50 p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          required
        />
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setTicketStatusAction(ticketId, "resolved").then(() =>
                  toast.success("Marked resolved"),
                )
              }
            >
              <CheckCircle2 className="size-4" /> Resolve
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() =>
                setTicketStatusAction(ticketId, "closed").then(() =>
                  toast.success("Ticket closed"),
                )
              }
            >
              <Lock className="size-4" /> Close
            </Button>
          </div>
          <SubmitButton variant="gradient" size="sm" pendingText="Sending…">
            Send reply
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}
