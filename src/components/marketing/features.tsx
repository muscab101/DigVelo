"use client";

import { motion } from "framer-motion";
import {
  Wallet,
  Zap,
  ShieldCheck,
  BarChart3,
  Bell,
  Boxes,
} from "lucide-react";
import { Card } from "@/components/ui/card";

const features = [
  {
    icon: Zap,
    title: "Instant automated delivery",
    desc: "Keys and credentials are released from inventory the moment payment clears — no waiting, no manual steps.",
  },
  {
    icon: Wallet,
    title: "Wallet-first checkout",
    desc: "Fund once via Paystack, then buy in one tap. Every credit, debit and refund is tracked in a full ledger.",
  },
  {
    icon: ShieldCheck,
    title: "Secured with RLS",
    desc: "Row-Level Security on every table, ACID-safe purchases, and fraud checks keep your data locked down.",
  },
  {
    icon: Boxes,
    title: "Live stock management",
    desc: "Real-time availability and status so you never oversell — race conditions handled at the database level.",
  },
  {
    icon: BarChart3,
    title: "Powerful admin analytics",
    desc: "Revenue streams, top sellers and active users visualised with clean, real-time charts.",
  },
  {
    icon: Bell,
    title: "Notifications & support",
    desc: "In-app notification center plus ticket-based support keep buyers informed end to end.",
  },
];

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-6 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Everything you need to sell{" "}
          <span className="text-gradient">digital products</span>
        </h2>
        <p className="mt-4 text-muted-foreground">
          An enterprise-grade platform, minus the enterprise complexity.
        </p>
      </div>

      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
          >
            <Card
              glass
              className="gradient-border group h-full p-6 transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                <f.icon className="size-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {f.desc}
              </p>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
