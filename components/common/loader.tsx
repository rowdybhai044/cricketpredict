import { cn } from "@/lib/utils";

const SIZE = {
  sm: { icon: "size-4", stroke: 3.5, text: "text-xs", gap: "gap-1.5" },
  md: { icon: "size-6", stroke: 3, text: "text-sm", gap: "gap-2" },
  lg: { icon: "size-10", stroke: 2.5, text: "text-base", gap: "gap-3" },
} as const;

export type LoaderSize = keyof typeof SIZE;

type LoaderProps = {
  size?: LoaderSize;
  /** Optional text shown next to (or under, when `center`) the spinner. */
  text?: string;
  /** Section loader: full width, stacked, with vertical padding. */
  center?: boolean;
  /** Use inside buttons: hides it from screen readers (the button announces itself). */
  decorative?: boolean;
  /** Screen-reader label when no `text` is given. */
  label?: string;
  className?: string;
};

export function Loader({
  size = "md",
  text,
  center = false,
  decorative = false,
  label = "Loading",
  className,
}: LoaderProps) {
  const s = SIZE[size];

  return (
    <span
      {...(decorative
        ? { "aria-hidden": true }
        : { role: "status", "aria-live": "polite" as const })}
      className={cn(
        "inline-flex items-center justify-center",
        s.gap,
        center && "flex w-full flex-col py-10 text-primary",
        className
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={cn(s.icon, "shrink-0 animate-spin [animation-duration:700ms]")}
      >
        <circle
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth={s.stroke}
          className="opacity-20"
        />
        <path
          d="M12 2a10 10 0 0 1 10 10"
          stroke="currentColor"
          strokeWidth={s.stroke}
          strokeLinecap="round"
        />
      </svg>

      {text ? (
        <span className={cn(s.text, "font-medium", center ? "text-muted" : "opacity-90")}>
          {text}
        </span>
      ) : (
        !decorative && <span className="sr-only">{label}</span>
      )}
    </span>
  );
}

/**
 * Covers a card, form or modal body while it saves, without replacing it.
 * The parent must be `relative`. Not for buttons.
 */
export function LoaderOverlay({
  text,
  className,
}: {
  text?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "animate-fade-in absolute inset-0 z-10 flex items-center justify-center rounded-[inherit] bg-surface/70",
        className
      )}
    >
      <Loader text={text} className="text-primary" />
    </div>
  );
}