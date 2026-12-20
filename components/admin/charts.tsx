"use client";

import { animate, motion, useReducedMotion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/* ------------------------------- tokens -------------------------------- */

export const TONE = {
  primary: "rgb(var(--c-primary))",
  info: "rgb(var(--c-info))",
  warning: "rgb(var(--c-warning))",
  danger: "rgb(var(--c-danger))",
  accent: "rgb(var(--c-accent))",
  muted: "rgb(var(--c-muted))",
} as const;

export type Tone = keyof typeof TONE;

// full class strings so Tailwind can see them
export const TONE_BG: Record<Tone, string> = {
  primary: "bg-primary/10 text-primary",
  info: "bg-info/10 text-info",
  warning: "bg-warning/10 text-warning",
  danger: "bg-danger/10 text-danger",
  accent: "bg-accent/10 text-accent",
  muted: "bg-elevated text-muted",
};

const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------ formatters ------------------------------ */

export function compactNum(n: number) {
  const a = Math.abs(n);
  const s = n < 0 ? "-" : "";
  if (a >= 1e7) return `${s}${+(a / 1e7).toFixed(1)}Cr`;
  if (a >= 1e5) return `${s}${+(a / 1e5).toFixed(1)}L`;
  if (a >= 1e3) return `${s}${+(a / 1e3).toFixed(1)}K`;
  return `${s}${Math.round(a)}`;
}

export function compactINR(n: number) {
  const s = compactNum(n);
  return s.startsWith("-") ? `-₹${s.slice(1)}` : `₹${s}`;
}

function fmtDate(d: string, monthly: boolean, long = false) {
  const p = new Date(`${d}T00:00:00`);
  if (Number.isNaN(p.getTime())) return d;

  return p.toLocaleDateString(
    "en-IN",
    monthly
      ? { month: "short", year: "numeric" }
      : long
        ? { day: "numeric", month: "short", year: "numeric" }
        : { day: "numeric", month: "short" }
  );
}

/* ------------------------------ path helpers ----------------------------- */

const TOP = 6;
const BASE = 94;
const SPAN = BASE - TOP;

type Pt = { x: number; y: number };

function linePath(p: Pt[]) {
  return p.reduce((d, pt, i) => {
    if (i === 0) return `M${pt.x},${pt.y}`;
    const mx = (p[i - 1].x + pt.x) / 2;
    return `${d} C${mx},${p[i - 1].y} ${mx},${pt.y} ${pt.x},${pt.y}`;
  }, "");
}

function areaPath(p: Pt[]) {
  return `${linePath(p)} L${p[p.length - 1].x},${BASE} L${p[0].x},${BASE} Z`;
}

/* ------------------------------ AnimatedNumber --------------------------- */

export function AnimatedNumber({
  value,
  format = (n) => Math.round(n).toLocaleString("en-IN"),
  className,
}: {
  value: number;
  format?: (n: number) => string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? value : 0);
  const from = useRef(0);

  useEffect(() => {
    if (reduce) {
      setN(value);
      return;
    }
    const controls = animate(from.current, value, {
      duration: 0.9,
      ease: EASE,
      onUpdate: (v) => {
        from.current = v;
        setN(v);
      },
    });
    return () => controls.stop();
  }, [value, reduce]);

  return <span className={className}>{format(n)}</span>;
}

/* -------------------------------- Sparkline ------------------------------ */

export function Sparkline({
  values,
  tone = "primary",
  className,
}: {
  values: number[];
  tone?: Tone;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  if (values.length < 2) return null;

  const max = Math.max(...values, 1);
  const p = values.map((v, i) => ({
    x: (i / (values.length - 1)) * 100,
    y: BASE - (v / max) * SPAN,
  }));
  const color = TONE[tone];

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("h-10 w-full overflow-visible", className)}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: color }} stopOpacity={0.25} />
          <stop offset="100%" style={{ stopColor: color }} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={areaPath(p)} fill={`url(#${id})`} />
      <path
        d={linePath(p)}
        fill="none"
        strokeWidth={2}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        style={{ stroke: color }}
      />
    </svg>
  );
}

/* -------------------------------- ChartCard ------------------------------ */

export function ChartCard({
  title,
  subtitle,
  action,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("min-w-0 p-4 sm:p-5", className)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </Card>
  );
}

/* -------------------------------- AreaChart ------------------------------ */

export type Series = {
  id: string;
  label: string;
  tone: Tone;
  values: number[];
};

export function AreaChart({
  labels,
  series,
  format,
  axisFormat = compactNum,
  className,
}: {
  labels: string[];
  series: Series[];
  format: (n: number) => string;
  axisFormat?: (n: number) => string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const box = useRef<HTMLDivElement>(null);

  const [hidden, setHidden] = useState<string[]>([]);
  const [hover, setHover] = useState<number | null>(null);

  const n = labels.length;
  const visible = series.filter((s) => !hidden.includes(s.id));
  const max = Math.max(...visible.flatMap((s) => s.values), 1);
  const monthly = n > 0 && labels.every((l) => l.endsWith("-01"));

  const xOf = (i: number) => (n <= 1 ? 50 : (i / (n - 1)) * 100);
  const yOf = (v: number) => BASE - (v / max) * SPAN;

  const onMove = (e: React.PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || n === 0) return;
    const ratio = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
    setHover(n === 1 ? 0 : Math.round(ratio * (n - 1)));
  };

  const toggle = (id: string) =>
    setHidden((h) =>
      h.includes(id)
        ? h.filter((x) => x !== id)
        : h.length === series.length - 1
          ? h
          : [...h, id]
    );

  return (
    <div className={className}>
      {/* Legend / toggles */}
      <div className="mb-4 flex flex-wrap gap-2">
        {series.map((s) => {
          const off = hidden.includes(s.id);
          const total = s.values.reduce((a, b) => a + b, 0);
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={!off}
              onClick={() => toggle(s.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-all active:scale-95",
                off
                  ? "border-border text-muted opacity-60"
                  : "border-border bg-elevated"
              )}
            >
              <i
                className="size-2 rounded-full"
                style={{ background: TONE[s.tone] }}
              />
              <span className="font-medium">{s.label}</span>
              <span className="tabular-nums text-muted">{format(total)}</span>
            </button>
          );
        })}
      </div>

      {/* Plot */}
      <div
        ref={box}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        className="relative h-56 touch-pan-y select-none"
      >
        {/* grid */}
        <div
          className="pointer-events-none absolute inset-x-0 border-t border-dashed border-border"
          style={{ top: `${TOP}%` }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 border-t border-dashed border-border"
          style={{ top: "50%" }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 border-t border-border"
          style={{ top: `${BASE}%` }}
        />

        {/* y labels */}
        <span
          className="pointer-events-none absolute left-0 -translate-y-full text-[10px] tabular-nums text-muted"
          style={{ top: `${TOP}%` }}
        >
          {axisFormat(max)}
        </span>
        <span
          className="pointer-events-none absolute left-0 -translate-y-full text-[10px] tabular-nums text-muted"
          style={{ top: "50%" }}
        >
          {axisFormat(max / 2)}
        </span>

        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          <defs>
            <clipPath id={`${uid}-clip`}>
              <motion.rect
                x={-1}
                y={-5}
                height={110}
                initial={reduce ? false : { width: 0 }}
                animate={{ width: 102 }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </clipPath>
          </defs>

          <g clipPath={`url(#${uid}-clip)`}>
            {visible.map((s) => {
              const p = s.values.map((v, i) => ({ x: xOf(i), y: yOf(v) }));
              const color = TONE[s.tone];
              const gid = `${uid}-${s.id}`;

              return (
                <g key={s.id}>
                  <defs>
                    <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" style={{ stopColor: color }} stopOpacity={0.28} />
                      <stop offset="100%" style={{ stopColor: color }} stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  {p.length > 1 && (
                    <>
                      <path d={areaPath(p)} fill={`url(#${gid})`} />
                      <path
                        d={linePath(p)}
                        fill="none"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                        style={{ stroke: color }}
                      />
                    </>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* single point fallback */}
        {n === 1 &&
          visible.map((s) => (
            <span
              key={s.id}
              className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-surface"
              style={{
                left: "50%",
                top: `${yOf(s.values[0])}%`,
                background: TONE[s.tone],
              }}
            />
          ))}

        {/* hover */}
        {hover !== null && labels[hover] !== undefined && (
          <>
            <div
              className="pointer-events-none absolute inset-y-0 w-px bg-border"
              style={{ left: `${xOf(hover)}%` }}
            />

            {visible.map((s) => (
              <span
                key={s.id}
                className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-surface"
                style={{
                  left: `${xOf(hover)}%`,
                  top: `${yOf(s.values[hover] ?? 0)}%`,
                  background: TONE[s.tone],
                }}
              />
            ))}

            <div
              className={cn(
                "animate-fade-in pointer-events-none absolute top-0 z-10 min-w-36 rounded-xl border border-border bg-surface p-2.5 text-xs shadow-xl",
                xOf(hover) > 60
                  ? "-translate-x-[calc(100%+12px)]"
                  : "translate-x-3"
              )}
              style={{ left: `${xOf(hover)}%` }}
            >
              <p className="mb-1.5 font-semibold">
                {fmtDate(labels[hover], monthly, true)}
              </p>
              <div className="space-y-1">
                {visible.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-1.5 text-muted">
                      <i
                        className="size-2 rounded-full"
                        style={{ background: TONE[s.tone] }}
                      />
                      {s.label}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {format(s.values[hover] ?? 0)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* x labels */}
      {n > 0 && (
        <div className="mt-2 flex justify-between text-[10px] text-muted">
          <span>{fmtDate(labels[0], monthly)}</span>
          {n > 2 && <span>{fmtDate(labels[Math.floor(n / 2)], monthly)}</span>}
          {n > 1 && <span>{fmtDate(labels[n - 1], monthly)}</span>}
        </div>
      )}
    </div>
  );
}

/* --------------------------------- BarChart ------------------------------- */

export function BarChart({
  labels,
  values,
  tone = "info",
  format = (n) => n.toLocaleString("en-IN"),
}: {
  labels: string[];
  values: number[];
  tone?: Tone;
  format?: (n: number) => string;
}) {
  const reduce = useReducedMotion();
  const max = Math.max(...values, 1);
  const monthly = labels.length > 0 && labels.every((l) => l.endsWith("-01"));

  return (
    <div>
      <div className="flex h-44 items-end gap-1 border-b border-border">
        {values.map((v, i) => (
          <div
            key={`${labels[i]}-${i}`}
            className="group relative flex h-full min-w-0 flex-1 items-end justify-center"
          >
            <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-border bg-surface px-2 py-1 text-[10px] shadow-lg group-hover:block">
              <b className="tabular-nums">{format(v)}</b>
              <span className="ml-1 text-muted">{fmtDate(labels[i], monthly)}</span>
            </span>

            <motion.div
              className="w-full max-w-8 rounded-t-md opacity-80 transition-opacity group-hover:opacity-100"
              style={{ background: TONE[tone] }}
              initial={reduce ? false : { height: 0 }}
              animate={{ height: `${v > 0 ? Math.max((v / max) * 100, 3) : 1}%` }}
              transition={{ duration: 0.6, delay: Math.min(i * 0.02, 0.5), ease: EASE }}
            />
          </div>
        ))}
      </div>

      {labels.length > 0 && (
        <div className="mt-2 flex justify-between text-[10px] text-muted">
          <span>{fmtDate(labels[0], monthly)}</span>
          {labels.length > 1 && (
            <span>{fmtDate(labels[labels.length - 1], monthly)}</span>
          )}
        </div>
      )}
    </div>
  );
}

/* -------------------------------- DonutChart ------------------------------ */

export type Segment = { label: string; value: number; tone: Tone };

export function DonutChart({
  segments,
  centerValue,
  centerLabel,
}: {
  segments: Segment[];
  centerValue: React.ReactNode;
  centerLabel: string;
}) {
  const reduce = useReducedMotion();
  const R = 40;
  const C = 2 * Math.PI * R;
  const total = segments.reduce((s, x) => s + x.value, 0);
  const live = segments.filter((s) => s.value > 0);
  let acc = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative size-40 shrink-0">
        <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full -rotate-90">
          <circle
            cx={50}
            cy={50}
            r={R}
            fill="none"
            strokeWidth={12}
            style={{ stroke: "rgb(var(--c-elevated))" }}
          />

          {total > 0 &&
            live.map((s, i) => {
              const len = (s.value / total) * C;
              const offset = acc;
              acc += len;
              const dash = Math.max(len - (live.length > 1 ? 2 : 0), 0.01);

              return (
                <motion.circle
                  key={s.label}
                  cx={50}
                  cy={50}
                  r={R}
                  fill="none"
                  strokeWidth={12}
                  strokeDashoffset={-offset}
                  style={{ stroke: TONE[s.tone] }}
                  initial={reduce ? false : { strokeDasharray: `0 ${C}` }}
                  animate={{ strokeDasharray: `${dash} ${C}` }}
                  transition={{ duration: 0.9, delay: i * 0.1, ease: EASE }}
                />
              );
            })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-bold tabular-nums">{centerValue}</span>
          <span className="text-[11px] text-muted">{centerLabel}</span>
        </div>
      </div>

      <ul className="w-full flex-1 space-y-2">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="inline-flex items-center gap-2 text-muted">
              <i className="size-2.5 rounded-full" style={{ background: TONE[s.tone] }} />
              {s.label}
            </span>
            <span className="tabular-nums">
              <b className="font-semibold">{s.value.toLocaleString("en-IN")}</b>
              <span className="ml-1.5 text-xs text-muted">
                {total > 0 ? Math.round((s.value / total) * 100) : 0}%
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* --------------------------------- SplitBar ------------------------------- */

export function SplitBar({
  title,
  segments,
  footer,
}: {
  title: string;
  segments: Segment[];
  footer?: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const total = segments.reduce((s, x) => s + x.value, 0);

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted tabular-nums">{total} requests</p>
      </div>

      <div className="flex h-2.5 gap-px overflow-hidden rounded-full bg-elevated">
        {total > 0 &&
          segments.map((s, i) =>
            s.value > 0 ? (
              <motion.div
                key={s.label}
                title={`${s.label}: ${s.value}`}
                style={{ background: TONE[s.tone] }}
                initial={reduce ? false : { width: 0 }}
                animate={{ width: `${(s.value / total) * 100}%` }}
                transition={{ duration: 0.8, delay: i * 0.08, ease: EASE }}
              />
            ) : null
          )}
      </div>

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        {segments.map((s) => (
          <span key={s.label} className="inline-flex items-center gap-1.5">
            <i className="size-2 rounded-full" style={{ background: TONE[s.tone] }} />
            {s.label} <b className="font-semibold text-foreground tabular-nums">{s.value}</b>
          </span>
        ))}
      </div>

      {footer && <div className="mt-2 text-xs text-muted">{footer}</div>}
    </div>
  );
}

/* ------------------------------ BreakdownList ----------------------------- */

export function BreakdownList({
  items,
  format,
}: {
  items: { label: string; value: number; tone: Tone }[];
  format: (n: number) => string;
}) {
  const reduce = useReducedMotion();
  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <ul className="space-y-3.5">
      {items.map((item, i) => (
        <li key={item.label}>
          <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
            <span className="text-muted">{item.label}</span>
            <span className="font-semibold tabular-nums">{format(item.value)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-elevated">
            <motion.div
              className="h-full rounded-full"
              style={{ background: TONE[item.tone] }}
              initial={reduce ? false : { width: 0 }}
              animate={{ width: `${(item.value / max) * 100}%` }}
              transition={{ duration: 0.8, delay: i * 0.06, ease: EASE }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}