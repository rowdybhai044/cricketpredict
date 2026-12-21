"use client";

import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { WalletChip } from "./wallet-chip";

export function PageHeader({
  title,
  back = true,
  showWallet = true,
}: {
  title?: string;
  back?: boolean;
  showWallet?: boolean;
}) {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex items-center gap-3 border-b bg-background/85 px-4 py-3 pt-safe backdrop-blur transition-[box-shadow,border-color] duration-200",
        scrolled
          ? "border-border shadow-[0_4px_16px_-8px_rgb(0_0_0/0.25)]"
          : "border-transparent"
      )}
    >
      {back && (
        <button
          onClick={() => router.back()}
          aria-label="Go back"
          className="-ml-1.5 rounded-full p-1.5 transition-all hover:bg-elevated active:scale-90"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
      )}

      {title ? (
        <motion.h1
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="flex-1 truncate text-lg font-semibold"
        >
          {title}
        </motion.h1>
      ) : (
        <span className="flex-1 text-xl font-bold tracking-tight">
          Toss<span className="text-primary">Win</span>
        </span>
      )}

      {showWallet && <WalletChip />}
    </header>
  );
}