"use client";

import * as React from "react";
import { useActionState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";
import { FormAlert } from "@/components/ui/alert";
import {
  upsertCategoryAction,
  deleteCategoryAction,
  type CategoryState,
} from "./actions";
import { toast } from "sonner";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
};

export function CategoryDialog({ category }: { category?: Category }) {
  const [open, setOpen] = React.useState(false);
  const [state, formAction] = useActionState<CategoryState, FormData>(
    upsertCategoryAction,
    null,
  );

  React.useEffect(() => {
    if (state?.success) {
      toast.success(state.success);
      setOpen(false);
    }
  }, [state]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {category ? (
          <Button variant="ghost" size="icon" aria-label="Edit">
            <Pencil className="size-4" />
          </Button>
        ) : (
          <Button variant="gradient" size="sm">
            <Plus className="size-4" /> Add category
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{category ? "Edit category" : "New category"}</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="grid gap-4">
          <FormAlert message={state?.error} />
          {category && <input type="hidden" name="id" value={category.id} />}
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" defaultValue={category?.name} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" name="slug" defaultValue={category?.slug} placeholder="streaming" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Input id="description" name="description" defaultValue={category?.description ?? ""} />
          </div>
          <SubmitButton variant="gradient" pendingText="Saving…">
            Save category
          </SubmitButton>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteCategoryButton({ id }: { id: string }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Delete"
      className="text-destructive"
      onClick={() =>
        deleteCategoryAction(id).then(() => toast.success("Category deleted"))
      }
    >
      <Trash2 className="size-4" />
    </Button>
  );
}
