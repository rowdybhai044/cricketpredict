"use client";

import { animate, motion, type Variants } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Skeleton } from "@/components/skeletons/skeleton";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const EASE = [0.22, 1, 0.36, 1] as const;

export const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE } },
};

/** Normalises the different errorInfo shapes (string or { message }). */
export function errMsg(info: unknown, fallback: string): string {
  if (typeof info === "string" && info) return info;
  const m = (info as { message?: string } | null)?.message;
  return m || fallback;
}

export function CountUp({ value }: { value: number }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 0.8,
      ease: EASE,
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => controls.stop();
  }, [value]);

  return <>{n}</>;
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: EASE }}
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </motion.div>
  );
}

export function StatTile({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  tone: string; // e.g. "bg-info/10 text-info"
}) {
  return (
    <motion.div variants={itemVariants}>
      <Card className="flex items-center gap-3 p-4">
        <div className={`rounded-xl p-2.5 ${tone}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted">{label}</p>
          <p className="mt-0.5 text-xl font-bold tabular-nums">
            <CountUp value={value} />
          </p>
        </div>
      </Card>
    </motion.div>
  );
}

export function Avatar({ name }: { name?: string }) {
  return (
    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
      {(name?.trim().charAt(0) || "?").toUpperCase()}
    </div>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <Card key={i} className="flex items-center gap-3 p-4">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="h-6 w-20 rounded-lg" />
        </Card>
      ))}
    </div>
  );
}

/** Debounced search box. `onSearch` must be a stable callback (useCallback). */
export function SearchInput({
  onSearch,
  placeholder,
  className = "",
}: {
  onSearch: (value: string) => void;
  placeholder: string;
  className?: string;
}) {
  const [text, setText] = useState("");

  useEffect(() => {
    const id = setTimeout(() => onSearch(text), 400);
    return () => clearTimeout(id);
  }, [text, onSearch]);

  return (
    <div className={`relative w-full ${className}`}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <Input
        className="pl-9 pr-9"
        placeholder={placeholder}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {text && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => setText("")}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:bg-elevated hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}