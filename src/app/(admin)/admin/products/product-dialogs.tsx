"use client";

import * as React from "react";
import { useActionState } from "react";
import { Plus, Pencil, Package, Trash2 } from "lucide-react";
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
  upsertProductAction,
  uploadStockAction,
  deleteProductAction,
  type ProductState,
  type StockState,
} from "./actions";
import { toast } from "sonner";

type Category = { id: string; name: string };
type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  category_id: string | null;
  image_url: string | null;
  status: string;
  auto_delivery: boolean;
  featured: boolean;
};

export function ProductFormDialog({
  categories,
  product,
}: {
  categories: Category[];
  product?: Product;
}) {
  const [open, setOpen] = React.useState(false);
  const [state, formAction] = useActionState<ProductState, FormData>(
    upsertProductAction,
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
        {product ? (
          <Button variant="ghost" size="icon" aria-label="Edit">
            <Pencil className="size-4" />
          </Button>
        ) : (
          <Button variant="gradient" size="sm">
            <Plus className="size-4" /> Add product
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{product ? "Edit product" : "New product"}</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="grid max-h-[70vh] gap-4 overflow-y-auto pr-1">
          <FormAlert message={state?.error} />
          {product && <input type="hidden" name="id" value={product.id} />}
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" defaultValue={product?.name} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" name="slug" defaultValue={product?.slug} placeholder="netflix-premium" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              name="description"
              rows={3}
              defaultValue={product?.description ?? ""}
              className="rounded-lg border border-input bg-background/50 p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="price">Price (₦)</Label>
              <Input id="price" name="price" type="number" step="0.01" defaultValue={product?.price} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="categoryId">Category</Label>
              <select
                id="categoryId"
                name="categoryId"
                defaultValue={product?.category_id ?? ""}
                className="h-10 rounded-lg border border-input bg-background/50 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">None</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="imageUrl">Image URL</Label>
            <Input id="imageUrl" name="imageUrl" type="url" defaultValue={product?.image_url ?? ""} placeholder="https://…" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              name="status"
              defaultValue={product?.status ?? "active"}
              className="h-10 rounded-lg border border-input bg-background/50 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="sold_out">Sold out</option>
            </select>
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="autoDelivery" defaultChecked={product?.auto_delivery ?? true} />
              Auto delivery
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="featured" defaultChecked={product?.featured ?? false} />
              Featured
            </label>
          </div>
          <SubmitButton variant="gradient" pendingText="Saving…">
            Save product
          </SubmitButton>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function StockDialog({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [state, formAction] = useActionState<StockState, FormData>(
    uploadStockAction,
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
        <Button variant="ghost" size="icon" aria-label="Upload stock">
          <Package className="size-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload stock — {productName}</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="grid gap-4">
          <FormAlert message={state?.error} />
          <input type="hidden" name="productId" value={productId} />
          <div className="grid gap-2">
            <Label htmlFor="secrets">Keys (one per line)</Label>
            <textarea
              id="secrets"
              name="secrets"
              rows={8}
              placeholder={"user1:pass1\nuser2:pass2\nAPIKEY-XXXX"}
              className="rounded-lg border border-input bg-background/50 p-3 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              required
            />
          </div>
          <SubmitButton variant="gradient" pendingText="Uploading…">
            Add keys
          </SubmitButton>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteProductButton({ id }: { id: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Delete" className="text-destructive">
          <Trash2 className="size-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete product?</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          This permanently removes the product and its stock. This cannot be undone.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() =>
              deleteProductAction(id).then(() => {
                toast.success("Product deleted");
                setOpen(false);
              })
            }
          >
            Delete
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
