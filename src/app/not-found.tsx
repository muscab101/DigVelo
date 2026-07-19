import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="grid-bg pointer-events-none absolute inset-0 -z-10" />
      <Logo className="mb-8" />
      <p className="text-7xl font-bold text-gradient">404</p>
      <h1 className="mt-4 text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="mt-8 flex gap-2">
        <Button variant="gradient" asChild>
          <Link href="/">Back home</Link>
        </Button>
        <Button variant="glass" asChild>
          <Link href="/marketplace">Marketplace</Link>
        </Button>
      </div>
    </div>
  );
}
