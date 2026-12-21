"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

function ThemeIcon({ dark }: { dark: boolean }) {
  return (
    <span className="relative inline-flex size-5 shrink-0">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={dark ? "moon" : "sun"}
          initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {dark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function ThemeToggle({
  variant = "row",
  className,
}: {
  variant?: "row" | "icon";
  className?: string;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // theme is only known on the client; avoids a hydration mismatch
  useEffect(() => setMounted(true), []);

  const dark = resolvedTheme !== "light";
  const set = (v: boolean) => setTheme(v ? "dark" : "light");

  if (variant === "icon") {
    return (
      <button
        type="button"
        aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
        onClick={() => set(!dark)}
        className={cn(
          "rounded-full p-2 text-muted transition-colors hover:bg-elevated hover:text-foreground active:scale-95",
          className
        )}
      >
        {mounted ? <ThemeIcon dark={dark} /> : <span className="block size-5" />}
      </button>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted",
        className
      )}
    >
      {mounted ? <ThemeIcon dark={dark} /> : <span className="block size-5" />}
      <span className="flex-1">Dark theme</span>
      {mounted ? (
        <Switch label="Dark theme" checked={dark} onChange={set} />
      ) : (
        <span className="block h-6 w-11" />
      )}
    </div>
  );
}