
"use client";

import { Button } from "@/components/ui/button";
import { Ban, Eye, Pencil, Trophy } from "lucide-react";
import { useRouter } from "next/navigation";
import type { Match } from "./types";

type Props = {
  match: Match;
  onEdit: (match: Match) => void;
  onSetWinner: (match: Match) => void;
  onCancel: (match: Match) => void;
};

export function MatchActions({
  match,
  onEdit,
  onSetWinner,
  onCancel,
}: Props) {
  const router = useRouter();
  const started = new Date() >= new Date(match.start_time);

  const canCancel = [
    "UPCOMING",
    "LIVE",
    "BET_CLOSED",
  ].includes(match.status);

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => router.push(`/admin/match/${match.id}`)}
      >
        <Eye className="h-4 w-4" />
        View
      </Button>

      <Button
        size="sm"
        variant="secondary"
        onClick={() => onEdit(match)}
      >
        <Pencil className="h-3.5 w-3.5" />
        Edit
      </Button>

      <Button
        size="sm"
        variant="secondary"
        disabled={!started || !!match.winner || match.status === "CANCELLED"}
        onClick={() => onSetWinner(match)}
      >
        <Trophy className="h-3.5 w-3.5" />
        Set winner
      </Button>

      <Button
        size="sm"
        variant="danger"
        disabled={!canCancel}
        title={canCancel ? "" : "This match cannot be cancelled"}
        onClick={() => onCancel(match)}
      >
        <Ban className="h-3.5 w-3.5" />
        Cancel
      </Button>
    </div>
  );
}
