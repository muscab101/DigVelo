"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { productSchema, stockUploadSchema } from "@/lib/validations";
import { audit } from "@/lib/audit";

export type ProductState = { error?: string; success?: string } | null;

export async function upsertProductAction(
  _prev: ProductState,
  formData: FormData,
): Promise<ProductState> {
  const admin = await requireAdmin();
  const id = (formData.get("id") as string) || null;

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    price: formData.get("price"),
    categoryId: (formData.get("categoryId") as string) || null,
    imageUrl: formData.get("imageUrl") ?? "",
    status: formData.get("status") ?? "active",
    autoDelivery: formData.get("autoDelivery") === "on",
    featured: formData.get("featured") === "on",
  });
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const svc = createServiceClient();
  const row = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description || null,
    price: parsed.data.price,
    category_id: parsed.data.categoryId || null,
    image_url: parsed.data.imageUrl || null,
    status: parsed.data.status,
    auto_delivery: parsed.data.autoDelivery,
    featured: parsed.data.featured,
  };

  const { error } = id
    ? await svc.from("products").update(row).eq("id", id)
    : await svc.from("products").insert(row);

  if (error)
    return {
      error: error.message.includes("duplicate")
        ? "That slug is already taken."
        : "Could not save product.",
    };

  await audit(id ? "admin.product_updated" : "admin.product_created", {
    actorId: admin.id,
    target: id ?? parsed.data.slug,
  });
  revalidatePath("/admin/products");
  revalidatePath("/marketplace");
  return { success: "Product saved." };
}

export async function deleteProductAction(id: string) {
  const admin = await requireAdmin();
  const svc = createServiceClient();
  await svc.from("products").delete().eq("id", id);
  await audit("admin.product_deleted", { actorId: admin.id, target: id });
  revalidatePath("/admin/products");
  revalidatePath("/marketplace");
}

export type StockState = { error?: string; success?: string } | null;

/** Bulk-upload stock keys (one secret per line). */
export async function uploadStockAction(
  _prev: StockState,
  formData: FormData,
): Promise<StockState> {
  const admin = await requireAdmin();
  const parsed = stockUploadSchema.safeParse({
    productId: formData.get("productId"),
    secrets: formData.get("secrets"),
  });
  if (!parsed.success) return { error: "Paste at least one key." };

  const lines = parsed.data.secrets
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return { error: "No valid keys found." };

  const svc = createServiceClient();
  const rows = lines.map((secret) => ({
    product_id: parsed.data.productId,
    secret,
  }));
  const { error } = await svc.from("product_stock").insert(rows);
  if (error) return { error: "Could not upload stock." };

  // Re-activate if it was sold out.
  await svc
    .from("products")
    .update({ status: "active" })
    .eq("id", parsed.data.productId)
    .eq("status", "sold_out");

  await audit("admin.stock_uploaded", {
    actorId: admin.id,
    target: parsed.data.productId,
    metadata: { count: lines.length },
  });
  revalidatePath("/admin/products");
  revalidatePath("/marketplace");
  return { success: `Added ${lines.length} key${lines.length > 1 ? "s" : ""}.` };
}
