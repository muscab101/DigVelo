"use client";

import * as React from "react";
import { animate, useMotionValue, useTransform, motion } from "framer-motion";
import { formatCurrency } from "@/lib/utils";

/** Animated number that counts up to `value` on mount / change. */
export function AnimatedCounter({
  value,
  currency = "NGN",
  className,
}: {
  value: number;
  currency?: string;
  className?: string;
}) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => formatCurrency(v, currency));

  React.useEffect(() => {
    const controls = animate(count, value, {
      duration: 1,
      ease: "easeOut",
    });
    return controls.stop;
  }, [value, count]);

  return <motion.span className={className}>{rounded}</motion.span>;
}
