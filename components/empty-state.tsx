import { cn } from "@/lib/utils";

type EmptyStateProps = {
  icon?: React.ReactNode;
  title?: string;
  hint?: string;
  /** Any node: a Button, a Link, or several. */
  action?: React.ReactNode;
  /** "sm" for use inside cards or tables. */
  size?: "sm" | "md";
  className?: string;
};

export function EmptyState({
  icon,
  title,
  hint,
  action,
  size = "md",
  className,
}: EmptyStateProps) {
  const sm = size === "sm";

  return (
    <div
      className={cn(
        "flex flex-col items-center text-center",
        sm ? "px-4 py-8" : "px-6 py-12 sm:py-16",
        className
      )}
    >
      {icon && (
        <div className="animate-fade-up relative mb-5">
          <span
            aria-hidden="true"
            className="absolute -inset-3 rounded-3xl bg-primary/5 ring-1 ring-primary/10"
          />
          <div
            className={cn(
              "relative flex items-center justify-center rounded-2xl bg-gradient-to-b from-elevated to-surface text-muted shadow-sm ring-1 ring-border",
              sm ? "size-12" : "size-16"
            )}
          >
            {icon}
          </div>
        </div>
      )}

      {title && (
        <p className="animate-fade-up text-base font-semibold [animation-delay:60ms]">
          {title}
        </p>
      )}

      {hint && (
        <p className="animate-fade-up mt-1.5 max-w-[280px] text-sm leading-relaxed text-muted [animation-delay:100ms] sm:max-w-sm">
          {hint}
        </p>
      )}

      {action && (
        <div className="animate-fade-up mt-6 flex flex-wrap items-center justify-center gap-2 [animation-delay:140ms]">
          {action}
        </div>
      )}
    </div>
  );
}