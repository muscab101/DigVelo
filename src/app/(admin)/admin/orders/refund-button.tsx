"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { refundOrderAction } from "./actions";
import { toast } from "sonner";

export function RefundButton({ orderId }: { orderId: string }) {
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <RotateCcw className="size-3.5" /> Refund
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Refund this order?</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          The order total is credited back to the buyer&apos;s wallet and the
          order is marked refunded.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={pending}
            onClick={() => {
              setPending(true);
              refundOrderAction(orderId).then(() => {
                toast.success("Order refunded");
                setPending(false);
                setOpen(false);
              });
            }}
          >
            Confirm refund
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
