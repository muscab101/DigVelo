import Link from "next/link";
import type { Metadata } from "next";
import { KeyRound, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const profile = await requireUser();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card glass>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <SettingsForm fullName={profile.full_name ?? ""} email={profile.email} />
        </CardContent>
      </Card>

      <Card glass>
        <CardHeader>
          <CardTitle>Security</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-border/60 p-4">
            <div className="flex items-center gap-3">
              <KeyRound className="size-5 text-primary" />
              <div>
                <p className="font-medium">Password</p>
                <p className="text-sm text-muted-foreground">
                  Reset your password via email link
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/forgot-password">Change</Link>
            </Button>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border/60 p-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="size-5 text-[hsl(var(--success))]" />
              <div>
                <p className="font-medium">Account role</p>
                <p className="text-sm text-muted-foreground">
                  Member since {formatDate(profile.created_at)}
                </p>
              </div>
            </div>
            <Badge variant={profile.role === "admin" ? "default" : "outline"} className="capitalize">
              {profile.role}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
