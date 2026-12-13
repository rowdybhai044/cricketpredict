import { ArrowDownToLine, ArrowUpFromLine, Trophy, X, Undo2, Timer, SlidersHorizontal } from "lucide-react";
import type { Txn } from "@/lib/mock-data";
import { StatusBadge } from "./ui/badge";
import { cn, formatDateTime, inr } from "@/lib/utils";
import { Transaction } from "@/types/matches/responses";

const meta = {
  deposit: { icon: ArrowDownToLine, tint: "bg-primary/15 text-primary" },
  withdrawal: { icon: ArrowUpFromLine, tint: "bg-info/15 text-info" },
  withdrawal_refund: { icon: Undo2, tint: "bg-primary/15 text-primary" },
  bet_placed: { icon: Timer, tint: "bg-info/15 text-info" },
  bet_won: { icon: Trophy, tint: "bg-accent/15 text-accent" },
  bet_lost: { icon: X, tint: "bg-danger/15 text-danger" },
  bet_refund: { icon: Undo2, tint: "bg-info/15 text-info" },
  adjustment: { icon: SlidersHorizontal, tint: "bg-warning/15 text-warning" },
} as const;

function getTransactionTitle(t: Transaction) {
  switch (t.type) {
    case "deposit":
      return `Deposit via ${t.method?.toUpperCase() || "UPI"}`;

    case "withdrawal":
      return `Withdrawal to ${t.method?.toUpperCase() || "UPI"}`;

    case "withdrawal_refund":
      return "Withdrawal Refund";

    case "bet_placed":
      return `Bet placed · ${t.match?.title || "Match"}`;

    case "bet_won":
      return `Won · ${t.match?.title || "Match"}`;

    case "bet_lost":
      return `Lost · ${t.match?.title || "Match"}`;

    case "bet_refund":
      return `Refund · ${t.match?.title || "Match"}`;

    case "adjustment":
      return "Wallet Adjustment";

    default:
      return "Wallet activity";
  }
}

export function TxnRow({ t }: { t: Transaction }) {
  const { icon: Icon, tint } = meta[t.type];

  const isCredit =
    t.type === "deposit" ||
    t.type === "withdrawal_refund" ||
    t.type === "bet_won" ||
    t.type === "bet_refund" ||
    (t.type === "adjustment" && t.direction === "credit");

  const amount = Number(t.amount);

  const displayStatus =
    t.type === "bet_won"
      ? "won"
      : t.type === "bet_lost"
        ? "lost"
        : t.type === "bet_refund"
          ? "refunded"
          : t.status;

  const showBadge = true;

  return (
    <div className="flex items-center gap-3 py-3">
      <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full", tint)}><Icon className="h-5 w-5" /></div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">
          {getTransactionTitle(t)}
        </p>
        <p className="text-xs text-muted">{formatDateTime(t.created_at)}</p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span
          className={cn(
            "text-sm font-semibold tabular-nums",
            isCredit ? "text-primary" : "text-danger"
          )}
        >
          {isCredit ? "+" : "−"}
          {inr(Math.abs(amount), false)}
        </span>
        {showBadge && (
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
    </div>
  );
}
