"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type PanInfo,
  type Variants,
} from "framer-motion";
import { ArrowRight, ShieldCheck, Wallet, Zap } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { HomeGuard } from "@/components/guards/HomeGuard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const slides = [
  {
    icon: Zap,
    coin: true,
    title: "Predict the toss",
    text: "Pick a side, set your stake, and see your potential win before you confirm.",
    chips: [
      { label: "Odds 1.90x", className: "-left-3 top-8 text-accent" },
      { label: "Stake ₹500", className: "-right-4 top-24 text-primary" },
      { label: "Win ₹950", className: "-bottom-1 left-6 text-info" },
    ],
  },
  {
    icon: Wallet,
    coin: false,
    title: "A wallet you can read",
    text: "Deposit by UPI, withdraw to UPI or bank. Every movement is listed in your ledger.",
    chips: [
      { label: "+ ₹2,000 deposit", className: "-left-4 top-10 text-primary" },
      { label: "UPI · Bank", className: "-right-3 top-28 text-info" },
      { label: "Full ledger", className: "-bottom-1 left-8 text-accent" },
    ],
  },
  {
    icon: ShieldCheck,
    coin: false,
    title: "Clear and fair",
    text: "Odds are shown up front. Results are settled by our team and visible in My Bets.",
    chips: [
      { label: "Odds up front", className: "-left-3 top-8 text-accent" },
      { label: "Settled by our team", className: "-right-6 top-24 text-primary" },
      { label: "Visible in My Bets", className: "-bottom-1 left-2 text-info" },
    ],
  },
];

const variants: Variants = {
  enter: (d: number) => ({ opacity: 0, x: d >= 0 ? 40 : -40 }),
  center: { opacity: 1, x: 0 },
  exit: (d: number) => ({ opacity: 0, x: d >= 0 ? -40 : 40 }),
};

function Coin({ reduce }: { reduce: boolean | null }) {
  return (
    <div className="[perspective:600px]">
      <motion.div
        className="relative size-20 [transform-style:preserve-3d]"
        animate={reduce ? undefined : { rotateY: 360 }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.8 }}
      >
        <div className="absolute inset-0 flex items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent/60 text-3xl font-black text-white shadow-lg ring-4 ring-accent/20 [backface-visibility:hidden]">
          T
        </div>
        <div className="absolute inset-0 flex items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/60 text-3xl font-black text-primary-fg shadow-lg ring-4 ring-primary/20 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          W
        </div>
      </motion.div>
    </div>
  );
}

function Stage({
  slide,
  reduce,
}: {
  slide: (typeof slides)[number];
  reduce: boolean | null;
}) {
  const Icon = slide.icon;

  return (
    <div className="relative mb-10 flex size-56 items-center justify-center">
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 rounded-full border border-dashed border-primary/30"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      />
      <span aria-hidden="true" className="absolute inset-6 rounded-full bg-primary/10 blur-2xl" />

      <div className="relative flex size-32 items-center justify-center rounded-[2rem] border border-border bg-surface shadow-xl ring-1 ring-primary/10">
        {slide.coin ? (
          <Coin reduce={reduce} />
        ) : (
          <Icon className="h-14 w-14 text-primary" strokeWidth={1.5} />
        )}
      </div>

      {slide.chips.map((c, i) => (
        <motion.span
          key={c.label}
          className={cn(
            "absolute whitespace-nowrap rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold shadow-md",
            c.className
          )}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1, y: reduce ? 0 : [0, -6, 0] }}
          transition={{
            opacity: { delay: 0.15 + i * 0.1 },
            scale: { delay: 0.15 + i * 0.1, type: "spring", stiffness: 300, damping: 20 },
            y: { duration: 3 + i, repeat: Infinity, ease: "easeInOut" },
          }}
        >
          {c.label}
        </motion.span>
      ))}
    </div>
  );
}

export default function Home() {
  const reduce = useReducedMotion();
  const [[i, dir], setPage] = useState<[number, number]>([0, 0]);

  const last = i === slides.length - 1;
  const S = slides[i];

  const paginate = useCallback(
    (d: number) =>
      setPage(([cur]) => {
        const n = cur + d;
        return n < 0 || n >= slides.length ? [cur, 0] : [n, d];
      }),
    []
  );

  const goTo = (n: number) => setPage(([cur]) => [n, n > cur ? 1 : -1]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") paginate(1);
      if (e.key === "ArrowLeft") paginate(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paginate]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) paginate(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) paginate(-1);
  };

  return (
    <HomeGuard>
      <div className="relative min-h-dvh overflow-hidden bg-background">
        {/* ambient glows */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <motion.div
            className="absolute -left-24 -top-24 size-72 rounded-full bg-primary/20 blur-3xl"
            animate={reduce ? undefined : { x: [0, 30, 0], y: [0, 20, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -bottom-28 -right-24 size-80 rounded-full bg-accent/15 blur-3xl"
            animate={reduce ? undefined : { x: [0, -30, 0], y: [0, -20, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 py-8 pb-safe pt-safe">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <span className="text-xl font-bold tracking-tight">
              Toss<span className="text-primary">Win</span>
            </span>
            <Link
              href="/login"
              className="rounded-full px-3 py-1 text-sm text-muted transition-colors hover:bg-elevated hover:text-foreground"
            >
              Skip
            </Link>
          </motion.div>

          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.div
                key={i}
                custom={dir}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={onDragEnd}
                className="flex w-full cursor-grab touch-pan-y flex-col items-center active:cursor-grabbing"
              >
                <Stage slide={S} reduce={reduce} />

                <div aria-live="polite">
                  <h1 className="text-2xl font-bold tracking-tight">{S.title}</h1>
                  <p className="mx-auto mt-3 max-w-xs text-muted">{S.text}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* progress */}
          <div className="mb-6 flex justify-center gap-2" role="tablist" aria-label="Introduction slides">
            {slides.map((_, n) => (
              <button
                key={n}
                type="button"
                role="tab"
                aria-selected={n === i}
                aria-label={`Slide ${n + 1}`}
                onClick={() => goTo(n)}
                className="flex h-4 items-center"
              >
                <motion.span
                  className={cn("block h-1.5 rounded-full", n === i ? "bg-primary" : "bg-border")}
                  animate={{ width: n === i ? 24 : 6 }}
                  transition={{ duration: 0.25 }}
                />
              </button>
            ))}
          </div>

          <div className="min-h-[6.25rem] space-y-2">
            {last ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-2"
              >
                <Link href="/register" className="block">
                  <Button className="w-full">
                    Get started
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/login" className="block">
                  <Button variant="ghost" className="w-full">
                    I already have an account
                  </Button>
                </Link>
              </motion.div>
            ) : (
              <Button className="w-full" onClick={() => paginate(1)}>
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>

          <p className="mt-4 text-center text-xs text-muted">18+ only · Play responsibly</p>
        </div>
      </div>
    </HomeGuard>
  );
}