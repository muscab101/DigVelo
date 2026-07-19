"use client";

import { motion } from "framer-motion";
import { UserPlus, Wallet, MousePointerClick, Download } from "lucide-react";

const steps = [
  { icon: UserPlus, title: "Create an account", desc: "Sign up in seconds with email or a social login." },
  { icon: Wallet, title: "Fund your wallet", desc: "Top up securely via Paystack — instantly credited." },
  { icon: MousePointerClick, title: "Buy in one tap", desc: "Checkout is debited straight from your balance." },
  { icon: Download, title: "Get instant access", desc: "Your keys are delivered on-screen and by email." },
];

export function HowItWorks() {
  return (
    <section id="how" className="relative mx-auto max-w-6xl px-6 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          From sign-up to delivery in{" "}
          <span className="text-gradient">under a minute</span>
        </h2>
      </div>

      <div className="mt-16 grid gap-6 md:grid-cols-4">
        {steps.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="relative text-center"
          >
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,hsl(var(--grad-from)/0.15),hsl(var(--grad-to)/0.15))] text-primary ring-1 ring-primary/20">
              <s.icon className="size-6" />
            </div>
            <div className="mt-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Step {i + 1}
            </div>
            <h3 className="mt-1 text-lg font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
