import Link from "next/link";
import { Store } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { adminNav } from "@/components/dashboard/nav-config";
import { Badge } from "@/components/ui/badge";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireAdmin();

  return (
    <div className="flex min-h-screen">
      <Sidebar
        items={adminNav}
        footer={
          <div className="mt-4 space-y-2">
            <Badge variant="default" className="w-full justify-center py-1.5">
              Admin panel
            </Badge>
            <Link
              href="/marketplace"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <Store className="size-4" /> Back to store
            </Link>
          </div>
        }
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          items={adminNav}
          name={profile.full_name}
          email={profile.email}
          avatarUrl={profile.avatar_url}
          isAdmin
        />
        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
