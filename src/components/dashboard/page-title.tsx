"use client";

import { usePathname } from "next/navigation";
import type { NavItem } from "./nav-config";

export function PageTitle({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const match =
    [...items]
      .sort((a, b) => b.href.length - a.href.length)
      .find((i) =>
        i.href === pathname ? true : pathname.startsWith(i.href + "/"),
      ) ?? items[0];
  return <h1 className="text-lg font-semibold tracking-tight">{match?.label}</h1>;
}
