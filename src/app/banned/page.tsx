import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { signOutAction } from "@/app/(auth)/actions";

export const metadata = { title: "Account restricted" };

export default function BannedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card glass className="max-w-md text-center">
        <CardContent className="p-10">
          <ShieldAlert className="mx-auto size-14 text-destructive" />
          <h1 className="mt-4 text-2xl font-bold">Account restricted</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account has been suspended. If you believe this is a mistake,
            please contact our support team.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Button variant="outline" asChild>
              <Link href="/contact">Contact support</Link>
            </Button>
            <form action={signOutAction}>
              <Button type="submit" variant="ghost">Sign out</Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
