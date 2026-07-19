"use client";

import { useActionState } from "react";
import { Trash2, Eye, EyeOff } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SubmitButton } from "@/components/submit-button";
import { FormAlert } from "@/components/ui/alert";
import {
  addFaqAction,
  deleteFaqAction,
  addBannerAction,
  toggleBannerAction,
  deleteBannerAction,
  type CmsState,
} from "./actions";
import { toast } from "sonner";

type Faq = { id: string; question: string; answer: string };
type Banner = {
  id: string;
  title: string;
  subtitle: string | null;
  active: boolean;
};

export function CmsClient({ faqs, banners }: { faqs: Faq[]; banners: Banner[] }) {
  const [faqState, faqAction] = useActionState<CmsState, FormData>(addFaqAction, null);
  const [bannerState, bannerAction] = useActionState<CmsState, FormData>(addBannerAction, null);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* FAQs */}
      <Card glass>
        <CardHeader>
          <CardTitle>FAQs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form action={faqAction} className="grid gap-3">
            <FormAlert message={faqState?.error} />
            {faqState?.success && <FormAlert message={faqState.success} variant="success" />}
            <div className="grid gap-1.5">
              <Label htmlFor="question">Question</Label>
              <Input id="question" name="question" required />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="answer">Answer</Label>
              <textarea
                id="answer"
                name="answer"
                rows={3}
                className="rounded-lg border border-input bg-background/50 p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                required
              />
            </div>
            <SubmitButton variant="gradient" size="sm" className="w-fit" pendingText="Adding…">
              Add FAQ
            </SubmitButton>
          </form>

          <ul className="divide-y divide-border/50">
            {faqs.map((f) => (
              <li key={f.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-medium">{f.question}</p>
                  <p className="line-clamp-2 text-sm text-muted-foreground">{f.answer}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => deleteFaqAction(f.id).then(() => toast.success("FAQ deleted"))}
                  aria-label="Delete FAQ"
                >
                  <Trash2 className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Banners */}
      <Card glass>
        <CardHeader>
          <CardTitle>Homepage banners</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form action={bannerAction} className="grid gap-3">
            <FormAlert message={bannerState?.error} />
            {bannerState?.success && <FormAlert message={bannerState.success} variant="success" />}
            <div className="grid gap-1.5">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="subtitle">Subtitle</Label>
              <Input id="subtitle" name="subtitle" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="imageUrl">Image URL</Label>
                <Input id="imageUrl" name="imageUrl" type="url" />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="link">Link</Label>
                <Input id="link" name="link" />
              </div>
            </div>
            <SubmitButton variant="gradient" size="sm" className="w-fit" pendingText="Adding…">
              Add banner
            </SubmitButton>
          </form>

          <ul className="divide-y divide-border/50">
            {banners.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{b.title}</p>
                    <Badge variant={b.active ? "success" : "outline"}>
                      {b.active ? "Active" : "Hidden"}
                    </Badge>
                  </div>
                  {b.subtitle && <p className="text-sm text-muted-foreground">{b.subtitle}</p>}
                </div>
                <div className="flex shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      toggleBannerAction(b.id, !b.active).then(() =>
                        toast.success(b.active ? "Hidden" : "Shown"),
                      )
                    }
                    aria-label="Toggle"
                  >
                    {b.active ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    onClick={() => deleteBannerAction(b.id).then(() => toast.success("Banner deleted"))}
                    aria-label="Delete banner"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
