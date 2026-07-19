"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";
import type { NavItem } from "./nav-config";

export function SidebarNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const active =
          item.href === "/dashboard" || item.href === "/admin"
            ? pathname === item.href
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60",
            )}
          >
            {active && (
              <motion.span
                layoutId="sidebar-active"
                className="absolute inset-0 -z-10 rounded-lg bg-primary/10 ring-1 ring-primary/20"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <item.icon
              className={cn("size-4 shrink-0", active && "text-primary")}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar({
  items,
  footer,
}: {
  items: NavItem[];
  footer?: React.ReactNode;
}) {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-border/60 bg-card/30 px-4 py-5 lg:flex">
      <Link href="/" className="px-2">
        <Logo />
      </Link>
      <div className="mt-8 flex-1">
        <SidebarNav items={items} />
      </div>
      {footer}
    </aside>
  );
}
