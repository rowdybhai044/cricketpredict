"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useEffect } from "react";

import { cn, inr } from "@/lib/utils";

const defaultFormat = (v: number) => inr(v);

export function AnimatedNumber({
  value,
  className,
  format = defaultFormat,
}: {
  value: number;
  className?: string;
  /** Keep this stable (module-level or useCallback). */
  format?: (v: number) => string;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const text = useTransform(mv, format);

  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { type: "spring", stiffness: 180, damping: 24 });
    return () => c.stop();
  }, [value, mv, reduce]);

  return <motion.span className={cn("tabular-nums", className)}>{text}</motion.span>;
}