import { cn } from "@/lib/utils";

type SkeletonProps = React.HTMLAttributes<HTMLDivElement> & {
  /** rect: rounded block (default) · text: one line of text · circle: avatar/icon */
  variant?: "rect" | "text" | "circle";
  animation?: "shimmer" | "pulse" | "none";
};

export function Skeleton({
  className,
  variant = "rect",
  animation = "shimmer",
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "skeleton",
        animation === "shimmer" && "skeleton-shimmer",
        animation === "pulse" && "animate-pulse",
        variant === "rect" && "rounded-lg",
        variant === "text" && "h-4 w-full rounded-md",
        variant === "circle" && "shrink-0 rounded-full",
        className
      )}
      {...props}
    />
  );
}