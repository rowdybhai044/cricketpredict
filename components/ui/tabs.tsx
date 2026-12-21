"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

type TabItem<T extends string> = { value: T; label: string; count?: number };

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  id = "tabs",
  className,
}: {
  tabs: TabItem<T>[];
  value: T;
  onChange: (v: T) => void;
  id?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const last = tabs.length - 1;
    const next =
      e.key === "ArrowRight" ? (i === last ? 0 : i + 1)
        : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1)
          : e.key === "Home" ? 0
            : e.key === "End" ? last
              : -1;

    if (next < 0) return;
    e.preventDefault();
    onChange(tabs[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div
      className={cn("flex gap-1 rounded-2xl bg-elevated p-1 ring-1 ring-border/60", className)}
      role="tablist"
    >
      {tabs.map((t, i) => {
        const active = value === t.value;

        return (
          <button
            key={t.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "relative flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition-colors active:scale-[0.98]",
              active ? "text-foreground" : "text-muted hover:text-foreground"
            )}
          >
            {active && (
              <motion.span
                layoutId={`${id}-pill`}
                className="absolute inset-0 rounded-xl bg-surface shadow-sm ring-1 ring-border/60"
                transition={
                  reduce ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 32 }
                }
              />
            )}

            <span className="relative inline-flex items-center justify-center gap-1.5">
              {t.label}
              {t.count !== undefined && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums leading-none",
                    active ? "bg-primary/15 text-primary" : "bg-border/60 text-muted"
                  )}
                >
                  {t.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Chips<T extends string>({
  items,
  value,
  onChange,
  className,
}: {
  items: TabItem<T>[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // keep the active chip in view (the row scrolls sideways on small screens)
  useEffect(() => {
    const container = box.current;
    const el = container?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!container || !el) return;

    container.scrollTo({
      left: el.offsetLeft - (container.clientWidth - el.clientWidth) / 2,
      behavior: reduce ? "auto" : "smooth",
    });
  }, [value, reduce]);

  return (
    <div
      ref={box}
      className={cn("no-scrollbar relative -mx-4 flex gap-2 overflow-x-auto px-4 py-1", className)}
    >
      {items.map((i) => {
        const active = value === i.value;

        return (
          <button
            key={i.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(i.value)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition-all duration-200 active:scale-95",
              active
                ? "border-primary bg-primary/10 text-primary shadow-sm"
                : "border-border text-muted hover:border-primary/40 hover:text-foreground"
            )}
          >
            {i.label}
            {i.count !== undefined && (
              <span className="text-xs tabular-nums opacity-70">{i.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}