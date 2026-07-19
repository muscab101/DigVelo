"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const fade = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.1 * i, duration: 0.6, ease: "easeOut" as const },
  }),
};

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-40 pb-24">
      {/* Backdrops */}
      <div className="grid-bg pointer-events-none absolute inset-0 -z-10" />
      <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,hsl(var(--primary)/0.25),transparent_60%)] blur-2xl" />
      <div className="pointer-events-none absolute right-0 top-40 -z-10 size-72 rounded-full bg-[radial-gradient(circle,hsl(var(--accent)/0.2),transparent_60%)] blur-2xl animate-glow-pulse" />

      <div className="mx-auto max-w-4xl px-6 text-center">
        <motion.div variants={fade} custom={0} initial="hidden" animate="show">
          <Badge variant="glass" className="mx-auto">
            <Zap className="size-3 text-accent" />
            Instant delivery · wallet-powered checkout
          </Badge>
        </motion.div>

        <motion.h1
          variants={fade}
          custom={1}
          initial="hidden"
          animate="show"
          className="mt-6 text-balance text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl"
        >
          The <span className="text-gradient">digital marketplace</span> built
          for speed & trust
        </motion.h1>

        <motion.p
          variants={fade}
          custom={2}
          initial="hidden"
          animate="show"
          className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-muted-foreground"
        >
          Buy verified accounts, keys and digital products with instant,
          automated delivery. Fund your wallet once and check out in a single
          tap — protected end-to-end.
        </motion.p>

        <motion.div
          variants={fade}
          custom={3}
          initial="hidden"
          animate="show"
          className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Button variant="gradient" size="lg" asChild>
            <Link href="/register">
              Create your account <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button variant="glass" size="lg" asChild>
            <Link href="/marketplace">Browse marketplace</Link>
          </Button>
        </motion.div>

        <motion.div
          variants={fade}
          custom={4}
          initial="hidden"
          animate="show"
          className="mt-8 flex items-center justify-center gap-6 text-sm text-muted-foreground"
        >
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-4 text-[hsl(var(--success))]" />
            RLS-secured
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Zap className="size-4 text-accent" />
            Sub-second checkout
          </span>
        </motion.div>
      </div>
    </section>
  );
}
