"use client";

import * as React from "react";
import { useActionState } from "react";
import { MoreHorizontal, Ban, ShieldCheck, Wallet, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";
import { FormAlert } from "@/components/ui/alert";
import {
  toggleBanAction,
  setRoleAction,
  adjustWalletAction,
  type AdjustState,
} from "./actions";
import { toast } from "sonner";

export function UserActions({
  userId,
  banned,
  role,
  name,
}: {
  userId: string;
  banned: boolean;
  role: "user" | "admin";
  name: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [state, formAction] = useActionState<AdjustState, FormData>(
    adjustWalletAction,
    null,
  );

  React.useEffect(() => {
    if (state?.success) {
      toast.success(state.success);
      setOpen(false);
    }
  }, [state]);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Actions">
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setOpen(true)}>
            <Wallet /> Adjust wallet
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              setRoleAction(userId, role === "admin" ? "user" : "admin").then(() =>
                toast.success("Role updated"),
              )
            }
          >
            {role === "admin" ? <UserCheck /> : <ShieldCheck />}
            {role === "admin" ? "Make user" : "Make admin"}
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive focus:bg-destructive/10"
            onClick={() =>
              toggleBanAction(userId, !banned).then(() =>
                toast.success(banned ? "User unbanned" : "User banned"),
              )
            }
          >
            <Ban /> {banned ? "Unban" : "Ban"} user
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust wallet</DialogTitle>
            <DialogDescription>
              Credit (positive) or debit (negative) {name}&apos;s wallet. This is
              recorded in the ledger.
            </DialogDescription>
          </DialogHeader>
          <form action={formAction} className="grid gap-4">
            <FormAlert message={state?.error} />
            <input type="hidden" name="userId" value={userId} />
            <div className="grid gap-2">
              <Label htmlFor="amount">Amount (₦) — use minus to debit</Label>
              <Input id="amount" name="amount" type="number" step="1" placeholder="e.g. 5000 or -2000" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="reason">Reason</Label>
              <Input id="reason" name="reason" placeholder="Refund for order #…" required />
            </div>
            <SubmitButton variant="gradient" pendingText="Applying…">
              Apply adjustment
            </SubmitButton>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
