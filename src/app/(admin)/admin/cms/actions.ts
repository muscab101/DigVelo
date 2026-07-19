"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { audit } from "@/lib/audit";

export type CmsState = { error?: string; success?: string } | null;

const faqSchema = z.object({
  question: z.string().trim().min(4).max(200),
  answer: z.string().trim().min(4).max(2000),
});

export async function addFaqAction(_prev: CmsState, formData: FormData): Promise<CmsState> {
  const admin = await requireAdmin();
  const parsed = faqSchema.safeParse({
    question: formData.get("question"),
    answer: formData.get("answer"),
  });
  if (!parsed.success) return { error: "Enter a question and answer." };

  const svc = createServiceClient();
  await svc.from("faqs").insert(parsed.data);
  await audit("admin.faq_created", { actorId: admin.id });
  revalidatePath("/admin/cms");
  revalidatePath("/faq");
  return { success: "FAQ added." };
}

export async function deleteFaqAction(id: string) {
  await requireAdmin();
  const svc = createServiceClient();
  await svc.from("faqs").delete().eq("id", id);
  revalidatePath("/admin/cms");
  revalidatePath("/faq");
}

const bannerSchema = z.object({
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(200).optional().default(""),
  imageUrl: z.string().url().optional().or(z.literal("")),
  link: z.string().trim().max(300).optional().default(""),
});

export async function addBannerAction(_prev: CmsState, formData: FormData): Promise<CmsState> {
  const admin = await requireAdmin();
  const parsed = bannerSchema.safeParse({
    title: formData.get("title"),
    subtitle: formData.get("subtitle") ?? "",
    imageUrl: formData.get("imageUrl") ?? "",
    link: formData.get("link") ?? "",
  });
  if (!parsed.success) return { error: "Enter a banner title." };

  const svc = createServiceClient();
  await svc.from("banners").insert({
    title: parsed.data.title,
    subtitle: parsed.data.subtitle || undefined,
    image_url: parsed.data.imageUrl || undefined,
    link: parsed.data.link || undefined,
  });
  await audit("admin.banner_created", { actorId: admin.id });
  revalidatePath("/admin/cms");
  return { success: "Banner added." };
}

export async function toggleBannerAction(id: string, active: boolean) {
  await requireAdmin();
  const svc = createServiceClient();
  await svc.from("banners").update({ active }).eq("id", id);
  revalidatePath("/admin/cms");
}

export async function deleteBannerAction(id: string) {
  await requireAdmin();
  const svc = createServiceClient();
  await svc.from("banners").delete().eq("id", id);
  revalidatePath("/admin/cms");
}
