import type { Metadata } from "next";
import { Mail, MessageSquare, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Get in touch with the DigiVelo team.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 pb-20">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Get in <span className="text-gradient">touch</span>
        </h1>
        <p className="mt-3 text-muted-foreground">
          Questions, feedback, or need a hand? We&apos;re here to help.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {[
            { icon: Mail, title: "Email", desc: "support@digivelo.app" },
            { icon: MessageSquare, title: "Support tickets", desc: "Open one from your dashboard" },
            { icon: Clock, title: "Response time", desc: "Typically within a few hours" },
          ].map((c) => (
            <Card key={c.title} glass>
              <CardContent className="flex items-center gap-4 p-5">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <c.icon className="size-5" />
                </span>
                <div>
                  <p className="font-medium">{c.title}</p>
                  <p className="text-sm text-muted-foreground">{c.desc}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card glass className="gradient-border">
          <CardContent className="p-6">
            <ContactForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
