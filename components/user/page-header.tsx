"use client";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { WalletChip } from "./wallet-chip";

export function PageHeader({ title, back = true, showWallet = true }: { title?: string; back?: boolean; showWallet?: boolean }) {
  const router = useRouter();
  return (
    <header className="sticky top-2 z-30 flex items-center gap-3 border-b border-border bg-background/85 px-4 py-3 pt-safe backdrop-blur">
      {back && (
        <button onClick={() => router.back()} aria-label="Go back" className="-ml-1.5 rounded-full p-1.5 hover:bg-elevated">
          <ArrowLeft className="h-5 w-5" />
        </button>
      )}
      {title ? (
        <h1 className="flex-1 text-lg font-semibold">{title}</h1>
      ) : (
        <span className="flex-1 text-xl font-bold tracking-tight">
          Toss<span className="text-primary">Win</span>
        </span>
      )}
      {showWallet && <WalletChip />}
    </header>
  );
}
