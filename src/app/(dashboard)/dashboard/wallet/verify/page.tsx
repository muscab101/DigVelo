import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { verifyFundingAction } from "../actions";

export const metadata = { title: "Verifying payment" };

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string }>;
}) {
  const { reference } = await searchParams;
  const result = reference
    ? await verifyFundingAction(reference)
    : { ok: false, message: "Missing payment reference" };

  return (
    <div className="mx-auto max-w-md py-10">
      <Card glass className="gradient-border text-center">
        <CardContent className="p-8">
          {result.ok ? (
            <CheckCircle2 className="mx-auto size-14 text-[hsl(var(--success))]" />
          ) : (
            <XCircle className="mx-auto size-14 text-destructive" />
          )}
          <h2 className="mt-4 text-xl font-semibold">
            {result.ok ? "Payment successful" : "Payment not verified"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">{result.message}</p>
          <Button variant="gradient" className="mt-6" asChild>
            <Link href="/dashboard/wallet">Back to wallet</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
