import type { Metadata } from "next";
import Link from "next/link";
import { Zap, ShieldCheck, Users, Rocket } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description: "The story and mission behind DigiVelo.",
};

const values = [
  { icon: Zap, title: "Speed", desc: "Instant, automated delivery on every order." },
  { icon: ShieldCheck, title: "Trust", desc: "Security-first architecture, top to bottom." },
  { icon: Users, title: "Support", desc: "Real humans ready to help when you need it." },
  { icon: Rocket, title: "Innovation", desc: "A modern platform that keeps getting better." },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 pb-20">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
          Building the fastest way to buy{" "}
          <span className="text-gradient">digital products</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          DigiVelo was built to make buying verified digital goods effortless —
          fund a wallet once, check out in a tap, and get your keys instantly.
          No friction, no waiting, no surprises.
        </p>
      </div>

      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {values.map((v) => (
          <Card key={v.title} glass className="gradient-border">
            <CardContent className="p-5 text-center">
              <span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <v.icon className="size-5" />
              </span>
              <h3 className="mt-3 font-semibold">{v.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{v.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-14 text-center">
        <Button variant="gradient" size="lg" asChild>
          <Link href="/register">Join DigiVelo</Link>
        </Button>
      </div>
    </div>
  );
}
