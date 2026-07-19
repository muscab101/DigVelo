import Link from "next/link";
import type { Metadata } from "next";
import { Newspaper } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Blog & Updates",
  description: "News, product updates and guides from the DigiVelo team.",
};

export default async function BlogPage() {
  let posts: {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    cover_url: string | null;
    created_at: string;
  }[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("blog_posts")
      .select("id, title, slug, excerpt, cover_url, created_at")
      .eq("published", true)
      .order("created_at", { ascending: false });
    posts = data ?? [];
  }

  return (
    <div className="mx-auto max-w-5xl px-6 pb-20">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          The <span className="text-gradient">DigiVelo</span> blog
        </h1>
        <p className="mt-3 text-muted-foreground">Product updates, guides and news.</p>
      </div>

      {posts.length > 0 ? (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <Link key={p.id} href={`/blog/${p.slug}`}>
              <Card glass className="group h-full overflow-hidden transition-transform hover:-translate-y-1">
                <div className="aspect-[16/9] bg-secondary/40">
                  {p.cover_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.cover_url} alt={p.title} className="size-full object-cover" />
                  )}
                </div>
                <CardContent className="p-5">
                  <p className="text-xs text-muted-foreground">{formatDate(p.created_at)}</p>
                  <h3 className="mt-1 font-semibold group-hover:text-primary">{p.title}</h3>
                  {p.excerpt && (
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.excerpt}</p>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-16 flex flex-col items-center text-center">
          <Newspaper className="size-14 text-muted-foreground/40" />
          <p className="mt-4 text-lg font-medium">No posts yet</p>
          <p className="text-sm text-muted-foreground">Check back soon for updates.</p>
        </div>
      )}
    </div>
  );
}
