"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { categorySchema } from "@/lib/validations";
import { audit } from "@/lib/audit";

export type CategoryState = { error?: string; success?: string } | null;

export async function upsertCategoryAction(
  _prev: CategoryState,
  formData: FormData,
): Promise<CategoryState> {
  const admin = await requireAdmin();
  const id = (formData.get("id") as string) || null;
  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    icon: formData.get("icon") ?? "",
  });
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const svc = createServiceClient();
  const row = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description || null,
    icon: parsed.data.icon || null,
  };
  const { error } = id
    ? await svc.from("categories").update(row).eq("id", id)
    : await svc.from("categories").insert(row);
  if (error)
    return {
      error: error.message.includes("duplicate")
        ? "That slug already exists."
        : "Could not save category.",
    };

  await audit(id ? "admin.category_updated" : "admin.category_created", {
    actorId: admin.id,
    target: parsed.data.slug,
  });
  revalidatePath("/admin/categories");
  revalidatePath("/marketplace");
  return { success: "Category saved." };
}

export async function deleteCategoryAction(id: string) {
  const admin = await requireAdmin();
  const svc = createServiceClient();
  await svc.from("categories").delete().eq("id", id);
  await audit("admin.category_deleted", { actorId: admin.id, target: id });
  revalidatePath("/admin/categories");
  revalidatePath("/marketplace");
}
