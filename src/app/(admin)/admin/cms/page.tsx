import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { CmsClient } from "./cms-client";

export const metadata: Metadata = { title: "CMS" };

export default async function AdminCmsPage() {
  await requireAdmin();
  const svc = createServiceClient();
  const [{ data: faqs }, { data: banners }] = await Promise.all([
    svc.from("faqs").select("id, question, answer").order("sort_order"),
    svc.from("banners").select("id, title, subtitle, active").order("created_at", { ascending: false }),
  ]);

  return <CmsClient faqs={faqs ?? []} banners={banners ?? []} />;
}
