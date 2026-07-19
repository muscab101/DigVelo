import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { userNav } from "@/components/dashboard/nav-config";
import { formatCurrency } from "@/lib/utils";
import { Wallet } from "lucide-react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireUser();
  const supabase = await createClient();

  const { count: unread } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("is_read", false);

  return (
    <div className="flex min-h-screen">
      <Sidebar
        items={userNav}
        footer={
          <Link
            href="/dashboard/wallet"
            className="glass mt-4 flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-secondary/50"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Wallet className="size-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs text-muted-foreground">Wallet balance</span>
              <span className="block truncate font-semibold">
                {formatCurrency(profile.wallet_balance)}
              </span>
            </span>
          </Link>
        }
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          items={userNav}
          name={profile.full_name}
          email={profile.email}
          avatarUrl={profile.avatar_url}
          isAdmin={profile.role === "admin"}
          unread={unread ?? 0}
        />
        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
