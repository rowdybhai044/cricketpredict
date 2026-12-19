"use client";

import { motion } from "framer-motion";

import { formatDateTime, inr } from "@/lib/utils";
import { MyBetsResponse } from "@/types/matches/responses";

import { StatusBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface Props {
  bets: MyBetsResponse["results"];
}

export function MyBetsList({ bets }: Props) {
  return (
    <div className="space-y-3">
      {bets.map((b, i) => {
        const chosenTeam =
          b.chosen_option === "option_a"
            ? b.match.option_a
            : b.chosen_option === "option_b"
              ? b.match.option_b
              : "Unknown";

        return (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <Card className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">
                    {b.match.team_a_code} vs {b.match.team_b_code}
                  </p>
                  <p className="text-xs text-muted">
                    {b.match.league_name} · {formatDateTime(b.match.start_time)}
                  </p>
                </div>

                <StatusBadge status={b.status} />
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-elevated p-3 text-sm">
                <div>
                  <p className="text-xs text-muted">Pick</p>
                  <p className="font-medium">{chosenTeam}</p>
                </div>

                <div>
                  <p className="text-xs text-muted">Stake</p>
                  <p className="font-medium tabular-nums">
                    {inr(Number(b.stake), false)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted">Odds</p>
                  <p className="font-medium tabular-nums">
                    {Number(b.odds).toFixed(2)}x
                  </p>
                </div>
              </div>

              <p className="mt-3 text-sm">
                {b.status === "pending" && (
                  <span className="text-muted">
                    Potential{" "}
                    <b className="tabular-nums text-accent">
                      {inr(Number(b.potential_payout))}
                    </b>
                  </span>
                )}

                {b.status === "won" && (
                  <span className="font-semibold text-primary">
                    Won {inr(Number(b.potential_payout))}
                  </span>
                )}

                {b.status === "lost" && (
                  <span className="font-semibold text-danger/80">
                    Lost {inr(Number(b.stake))}
                  </span>
                )}

                {b.status === "refunded" && (
                  <span className="text-info">
                    Refunded {inr(Number(b.stake))}
                  </span>
                )}
              </p>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}