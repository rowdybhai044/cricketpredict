
"use client";

import { StatusBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";
import { MatchActions } from "./MatchActions";
import type { Match } from "./types";

type Props = {
  matches: Match[];
  onEdit: (match: Match) => void;
  onSetWinner: (match: Match) => void;
  onCancel: (match: Match) => void;
};

export function MatchCard({
  matches,
  onEdit,
  onSetWinner,
  onCancel,
}: Props) {
  const getWinnerName = (match: Match) => {
    if (match.winner === "option_a") return match.option_a;
    if (match.winner === "option_b") return match.option_b;
    return null;
  };

  return (
    <div className="space-y-3 md:hidden">
      {matches.map((match) => {
        const winnerName = getWinnerName(match);

        return (
          <Card key={match.id} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{match.title}</p>
                <p className="mt-1 text-xs text-muted">
                  {match.league_name} · {match.game_type}
                </p>
              </div>

              <StatusBadge status={match.status} />
            </div>

            <div className="flex items-center justify-between text-sm">
              <div>
                <p className="font-medium">{match.team_a}</p>
                <p className="text-xs text-muted">{match.team_a_code}</p>
              </div>

              <span className="text-xs text-muted">VS</span>

              <div className="text-right">
                <p className="font-medium">{match.team_b}</p>
                <p className="text-xs text-muted">{match.team_b_code}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-border pt-3 text-xs">
              <div>
                <p className="text-muted">Odds</p>
                <p className="mt-1 font-medium tabular-nums text-accent">
                  {Number(match.odds_a).toFixed(2)}x /{" "}
                  {Number(match.odds_b).toFixed(2)}x
                </p>
              </div>

              <div>
                <p className="text-muted">Start time</p>
                <p className="mt-1 font-medium">
                  {formatDateTime(match.start_time)}
                </p>
              </div>

              <div>
                <p className="text-muted">Bet closes</p>
                <p className="mt-1 font-medium">
                  {match.bet_close_time
                    ? formatDateTime(match.bet_close_time)
                    : "—"}
                </p>
              </div>

              <div>
                <p className="text-muted">Won Toss</p>
                <p className="mt-1 font-medium text-primary">
                  {winnerName || "—"}
                </p>
              </div>

              <div className="col-span-2">
                <MatchActions
                  match={match}
                  onEdit={onEdit}
                  onSetWinner={onSetWinner}
                  onCancel={onCancel}
                />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
