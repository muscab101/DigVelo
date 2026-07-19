import Link from "next/link";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "./user-menu";
import { MobileNav } from "./mobile-nav";
import { PageTitle } from "./page-title";
import type { NavItem } from "./nav-config";

export function Topbar({
  items,
  name,
  email,
  avatarUrl,
  isAdmin,
  unread = 0,
}: {
  items: NavItem[];
  name?: string | null;
  email: string;
  avatarUrl?: string | null;
  isAdmin?: boolean;
  unread?: number;
}) {
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border/60 bg-background/70 px-4 backdrop-blur-xl md:px-6">
      <MobileNav items={items} />
      <PageTitle items={items} />
      <div className="ml-auto flex items-center gap-2">
        <Button variant="glass" size="icon" asChild className="relative">
          <Link href="/dashboard/notifications" aria-label="Notifications">
            <Bell className="size-4" />
            {unread > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </Link>
        </Button>
        <ThemeToggle />
        <UserMenu name={name} email={email} avatarUrl={avatarUrl} isAdmin={isAdmin} />
      </div>
    </header>
  );
}
