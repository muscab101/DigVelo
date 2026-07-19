import {
  LayoutDashboard,
  Wallet,
  ShoppingBag,
  Bell,
  LifeBuoy,
  Settings,
  Store,
  Users,
  Boxes,
  Tags,
  Receipt,
  BarChart3,
  FileText,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

export const userNav: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/marketplace", label: "Marketplace", icon: Store },
  { href: "/dashboard/wallet", label: "Wallet", icon: Wallet },
  { href: "/dashboard/orders", label: "Orders", icon: ShoppingBag },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/support", label: "Support", icon: LifeBuoy },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export const adminNav: NavItem[] = [
  { href: "/admin", label: "Analytics", icon: BarChart3 },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/products", label: "Products", icon: Boxes },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/orders", label: "Orders", icon: Receipt },
  { href: "/admin/transactions", label: "Transactions", icon: Wallet },
  { href: "/admin/tickets", label: "Tickets", icon: LifeBuoy },
  { href: "/admin/cms", label: "CMS", icon: FileText },
];
