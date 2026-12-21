"use client";

import { motion } from "framer-motion";
import { Ban, CheckCircle2, Clock, RotateCcw, Trophy, XCircle } from "lucide-react";

import { StatusBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn, formatDateTime, inr } from "@/lib/utils";
import { MyBetsResponse } from "@/types/matches/responses";

interface Props {
  bets: MyBetsResponse["results"];
}

const OUTCOME: Record<
  string,
  { stripe: string; band: string; icon: React.ElementType }
> = {
  pending: { stripe: "bg-warning", band: "bg-warning/10 text-warning", icon: Clock },
  won: { stripe: "bg-primary", band: "bg-primary/10 text-primary", icon: Trophy },
  lost: { stripe: "bg-danger", band: "bg-danger/10 text-danger", icon: XCircle },
  refunded: { stripe: "bg-info", band: "bg-info/10 text-info", icon: RotateCcw },
  cancelled: { stripe: "bg-border", band: "bg-elevated text-muted", icon: Ban },
};

function outcomeText(status: string, stake: number, payout: number) {
  switch (status) {
    case "pending":
      return { label: "Potential win", value: inr(payout) };
    case "won":
      return { label: "You won", value: inr(payout) };
    case "lost":
      return { label: "You lost", value: inr(stake) };
    case "refunded":
      return { label: "Refunded", value: inr(stake) };
    case "cancelled":
      return { label: "Cancelled", value: "No charge" };
    default:
      return null;
  }
}

export function MyBetsList({ bets }: Props) {
  return (
    <div className="space-y-3">
      {bets.map((b, i) => {
        const status = String(b.status).toLowerCase();
        const style = OUTCOME[status] ?? OUTCOME.cancelled;
        const Icon = style.icon;
        const result = outcomeText(status, Number(b.stake), Number(b.potential_payout));

        const chosenTeam =
          b.chosen_option === "option_a"
            ? b.match.option_a
            : b.chosen_option === "option_b"
              ? b.match.option_b
              : "Unknown";

        // present on most payloads; hidden if the API doesn't send it
        const placed = (b as unknown as { created_at?: string }).created_at;

        return (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.05, 0.3), duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <Card className="overflow-hidden p-0 transition-shadow duration-300 hover:shadow-md">
              <div className="flex">
                <span className={cn("w-1 shrink-0", style.stripe)} />

                <div className="min-w-0 flex-1">
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">
                          {b.match.team_a_code}
                          <span className="mx-1.5 text-xs font-medium text-muted">vs</span>
                          {b.match.team_b_code}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-muted">
                          {b.match.league_name} · {formatDateTime(b.match.start_time)}
                        </p>
                      </div>

                      <StatusBadge status={b.status} />
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-elevated p-3 text-sm">
                      <div className="min-w-0">
                        <p className="text-xs text-muted">Pick</p>
                        <p className="mt-0.5 truncate font-semibold">{chosenTeam}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted">Stake</p>
                        <p className="mt-0.5 font-semibold tabular-nums">
                          {inr(Number(b.stake), false)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted">Odds</p>
                        <p className="mt-0.5 font-semibold tabular-nums text-accent">
                          {Number(b.odds).toFixed(2)}x
                        </p>
                      </div>
                    </div>
                  </div>

                  {result && (
                    <div
                      className={cn(
                        "flex items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-sm",
                        style.band
                      )}
                    >
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        {status === "won" ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <Icon className="h-4 w-4" />
                        )}
                        {result.label}
                      </span>
                      <span className="font-bold tabular-nums">{result.value}</span>
                    </div>
                  )}

                  {placed && (
                    <p className="border-t border-border px-4 py-2 text-[11px] text-muted">
                      Placed {formatDateTime(placed)}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}