import Link from "next/link";
import type { Metadata } from "next";
import { LifeBuoy, BookOpen, MessageSquare } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Support",
  description: "Get help with your DigiVelo account and orders.",
};

const options = [
  {
    icon: BookOpen,
    title: "Help Center",
    desc: "Browse answers to common questions.",
    href: "/faq",
    cta: "Visit FAQ",
  },
  {
    icon: MessageSquare,
    title: "Open a ticket",
    desc: "Sign in and create a support ticket from your dashboard.",
    href: "/dashboard/support",
    cta: "Open ticket",
  },
  {
    icon: LifeBuoy,
    title: "Contact us",
    desc: "Send us a message and we'll get back to you.",
    href: "/contact",
    cta: "Contact",
  },
];

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 pb-20">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          How can we <span className="text-gradient">help?</span>
        </h1>
        <p className="mt-3 text-muted-foreground">
          Choose the option that works best for you.
        </p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-3">
        {options.map((o) => (
          <Card key={o.title} glass className="gradient-border text-center">
            <CardContent className="flex flex-col items-center p-6">
              <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <o.icon className="size-6" />
              </span>
              <h3 className="mt-4 font-semibold">{o.title}</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{o.desc}</p>
              <Button variant="glass" size="sm" className="mt-4" asChild>
                <Link href={o.href}>{o.cta}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
