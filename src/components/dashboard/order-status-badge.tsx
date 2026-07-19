import { Badge } from "@/components/ui/badge";
import type { OrderStatus, TxnStatus, TicketStatus } from "@/lib/supabase/types";

const map: Record<string, { label: string; variant: "default" | "success" | "warning" | "destructive" | "accent" }> = {
  pending: { label: "Pending", variant: "warning" },
  completed: { label: "Completed", variant: "success" },
  failed: { label: "Failed", variant: "destructive" },
  refunded: { label: "Refunded", variant: "accent" },
  success: { label: "Success", variant: "success" },
  reversed: { label: "Reversed", variant: "destructive" },
  open: { label: "Open", variant: "warning" },
  resolved: { label: "Resolved", variant: "success" },
  closed: { label: "Closed", variant: "default" },
};

export function OrderStatusBadge({
  status,
}: {
  status: OrderStatus | TxnStatus | TicketStatus | string;
}) {
  const s = map[status] ?? { label: status, variant: "default" as const };
  return <Badge variant={s.variant}>{s.label}</Badge>;
}
