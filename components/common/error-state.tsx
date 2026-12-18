import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AlertTriangle, RotateCcw, WifiOff } from "lucide-react";

const PRESETS = {
  default: {
    Icon: AlertTriangle,
    title: "Something went wrong",
    description: "Your request could not be completed. Please try again.",
  },
  network: {
    Icon: WifiOff,
    title: "Unable to connect",
    description: "Check your internet connection and try again.",
  },
} as const;

type ErrorStateProps = {
  title?: string;
  description?: string;
  /** Renders a Retry button when provided. */
  onRetry?: () => void;
  retryLabel?: string;
  /** Show the retry button's loading state. */
  retrying?: boolean;
  /** Extra or replacement actions (e.g. a "Go back" link). */
  action?: React.ReactNode;
  /** Overrides the preset icon. */
  icon?: React.ReactNode;
  variant?: keyof typeof PRESETS;
  size?: "sm" | "md";
  className?: string;
};

export function ErrorState({
  title,
  description,
  onRetry,
  retryLabel = "Try again",
  retrying = false,
  action,
  icon,
  variant = "default",
  size = "md",
  className,
}: ErrorStateProps) {
  const preset = PRESETS[variant];
  const sm = size === "sm";

  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center text-center",
        sm ? "px-4 py-8" : "px-6 py-12 sm:py-16",
        className
      )}
    >
      <div className="animate-fade-up relative mb-5">
        <span
          aria-hidden="true"
          className="absolute -inset-3 rounded-3xl bg-danger/5 ring-1 ring-danger/10"
        />
        <div
          className={cn(
            "relative flex items-center justify-center rounded-2xl bg-danger/10 text-danger ring-1 ring-danger/20",
            sm ? "size-12" : "size-16"
          )}
        >
          {icon ?? <preset.Icon className={sm ? "h-5 w-5" : "h-7 w-7"} />}
        </div>
      </div>

      <p className="animate-fade-up text-base font-semibold [animation-delay:60ms]">
        {title ?? preset.title}
      </p>

      <p className="animate-fade-up mt-1.5 max-w-[280px] text-sm leading-relaxed text-muted [animation-delay:100ms] sm:max-w-sm">
        {description ?? preset.description}
      </p>

      {(onRetry || action) && (
        <div className="animate-fade-up mt-6 flex flex-wrap items-center justify-center gap-2 [animation-delay:140ms]">
          {onRetry && (
            <Button
              size="sm"
              variant="outline"
              onClick={onRetry}
              loading={retrying}
              disabled={retrying}
            >
              {!retrying && <RotateCcw className="mr-1.5 h-4 w-4" />}
              {retryLabel}
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}