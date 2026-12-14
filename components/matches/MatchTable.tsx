
"use client";

import { StatusBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";
import { MatchActions } from "./MatchActions";
import type { Match } from "./types";
import { useRouter } from "next/navigation";

type Props = {
  matches: Match[];
  onEdit: (match: Match) => void;
  onSetWinner: (match: Match) => void;
  onCancel: (match: Match) => void;
};

export function MatchTable({
  matches,
  onEdit,
  onSetWinner,
  onCancel,
}: Props) {
  const router = useRouter()
  const getWinnerName = (match: Match) => {
    if (match.winner === "option_a") return match.option_a;
    if (match.winner === "option_b") return match.option_b;
    return null;
  };

  return (
    <Card className="hidden overflow-x-auto md:block">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-border text-xs text-muted">
          <tr>
            <th className="p-4 font-medium">Match</th>
            <th className="p-4 font-medium">League / Format</th>
            <th className="p-4 font-medium">Odds</th>
            <th className="p-4 font-medium">Start time</th>
            <th className="p-4 font-medium">Bet closes</th>
            <th className="p-4 font-medium">Status</th>
            <th className="p-4 font-medium">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {matches.map((match) => {
            const winnerName = getWinnerName(match);

            return (
              <tr
                key={match.id}
                onClick={() => router.push(`/admin/match/${match.id}`)}
                className="cursor-pointer hover:bg-elevated/50 transition-colors"
              >
                <td className="p-4">
                  <p className="font-semibold">{match.team_a}</p>
                  <p className="text-muted">vs {match.team_b}</p>
                </td>

                <td className="p-4">
                  <p className="font-medium">{match.league_name}</p>
                  <p className="text-xs text-muted">{match.game_type}</p>
                </td>

                <td className="p-4">
                  <p className="tabular-nums text-accent">
                    {Number(match.odds_a).toFixed(2)}x ·{" "}
                    {Number(match.odds_b).toFixed(2)}x
                  </p>
                </td>

                <td className="p-4 tabular-nums">
                  {formatDateTime(match.start_time)}
                </td>

                <td className="p-4 tabular-nums">
                  {match.bet_close_time
                    ? formatDateTime(match.bet_close_time)
                    : "—"}
                </td>

                <td className="p-4">
                  <StatusBadge status={match.status} />

                  <p className="mt-1 text-xs text-muted">
                    Won Toss:{" "}
                    {winnerName ? (
                      <span className="font-medium text-primary">
                        {winnerName}
                      </span>
                    ) : (
                      <span>—</span>
                    )}
                  </p>
                </td>

                <td className="p-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MatchActions
                    match={match}
                    onEdit={onEdit}
                    onSetWinner={onSetWinner}
                    onCancel={onCancel}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}
