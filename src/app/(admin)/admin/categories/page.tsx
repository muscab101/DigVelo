import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { CategoryDialog, DeleteCategoryButton } from "./category-dialog";

export const metadata: Metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const svc = createServiceClient();
  const { data: categories } = await svc
    .from("categories")
    .select("*")
    .order("name");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {categories?.length ?? 0} categories
        </p>
        <CategoryDialog />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(categories ?? []).map((c) => (
          <Card key={c.id} glass>
            <CardContent className="flex items-start justify-between p-4">
              <div className="min-w-0">
                <p className="font-medium">{c.name}</p>
                <p className="text-xs text-muted-foreground">/{c.slug}</p>
                {c.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {c.description}
                  </p>
                )}
              </div>
              <div className="flex shrink-0">
                <CategoryDialog category={c} />
                <DeleteCategoryButton id={c.id} />
              </div>
            </CardContent>
          </Card>
        ))}
        {(!categories || categories.length === 0) && (
          <p className="col-span-full py-12 text-center text-sm text-muted-foreground">
            No categories yet.
          </p>
        )}
      </div>
    </div>
  );
}
