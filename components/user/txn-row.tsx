"use client";

import { motion } from "framer-motion";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  CircleDollarSign,
  SlidersHorizontal,
  Timer,
  Trophy,
  Undo2,
  X,
} from "lucide-react";

import { StatusBadge } from "@/components/ui/badge";
import { cn, formatDateTime, inr } from "@/lib/utils";
import { Transaction } from "@/types/matches/responses";

const meta: Record<string, { icon: React.ElementType; tint: string }> = {
  deposit: { icon: ArrowDownToLine, tint: "bg-primary/15 text-primary" },
  withdrawal: { icon: ArrowUpFromLine, tint: "bg-info/15 text-info" },
  withdrawal_refund: { icon: Undo2, tint: "bg-primary/15 text-primary" },
  bet_placed: { icon: Timer, tint: "bg-info/15 text-info" },
  bet_won: { icon: Trophy, tint: "bg-accent/15 text-accent" },
  bet_lost: { icon: X, tint: "bg-danger/15 text-danger" },
  bet_refund: { icon: Undo2, tint: "bg-info/15 text-info" },
  adjustment: { icon: SlidersHorizontal, tint: "bg-warning/15 text-warning" },
};

const FALLBACK = { icon: CircleDollarSign, tint: "bg-elevated text-muted" };

function getTransactionTitle(t: Transaction) {
  const match = t.match?.title || "Match";
  const method = t.method?.toUpperCase() || "UPI";

  switch (t.type) {
    case "deposit":
      return `Deposit via ${method}`;
    case "withdrawal":
      return `Withdrawal to ${method}`;
    case "withdrawal_refund":
      return "Withdrawal refund";
    case "bet_placed":
      return `Bet placed · ${match}`;
    case "bet_won":
      return `Won · ${match}`;
    case "bet_lost":
      return `Lost · ${match}`;
    case "bet_refund":
      return `Refund · ${match}`;
    case "adjustment":
      return "Wallet adjustment";
    default:
      return "Wallet activity";
  }
}

const CREDITS = ["deposit", "withdrawal_refund", "bet_won", "bet_refund"];

export function TxnRow({ t, index = 0 }: { t: Transaction; index?: number }) {
  const { icon: Icon, tint } = meta[t.type] ?? FALLBACK;

  const isCredit =
    CREDITS.includes(t.type) || (t.type === "adjustment" && t.direction === "credit");

  const amount = Math.abs(Number(t.amount)) || 0;

  const displayStatus =
    t.type === "bet_won"
      ? "won"
      : t.type === "bet_lost"
        ? "lost"
        : t.type === "bet_refund"
          ? "refunded"
          : t.status;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.25), duration: 0.25 }}
      className="flex items-center gap-3 py-3"
    >
      <div
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          tint
        )}
      >
        <Icon className="h-5 w-5" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{getTransactionTitle(t)}</p>
        <p className="text-xs text-muted">{formatDateTime(t.created_at)}</p>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1">
        <span
          className={cn(
            "text-sm font-semibold tabular-nums",
            isCredit ? "text-primary" : "text-danger"
          )}
        >
          {isCredit ? "+" : "−"}
          {inr(amount, false)}
        </span>

        {displayStatus && (
          <StatusBadge
            status={
              displayStatus as
              | "pending"
              | "approved"
              | "rejected"
              | "won"
              | "lost"
              | "refunded"
            }
          />
        )}
      </div>
    </motion.div>
  );
}