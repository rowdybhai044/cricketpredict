"use client";

import { motion } from "framer-motion";
import { Clock, Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { formatDateTime } from "@/lib/utils";
import { MatchData } from "@/types/matches/responses";
import { StatusBadge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";

export function MatchCard({
  match,
  index = 0,
}: {
  match: MatchData;
  index?: number;
}) {
  const upcoming = match.status === "UPCOMING";

  const renderTeam = (
    name: string,
    image: string | null
  ) => (
    <div className="flex items-center gap-3">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
        {image ? (
          <Image
            src={image}
            alt={name}
            fill
            sizes="40px"
            unoptimized
            className="object-contain p-1"
          />
        ) : (
          <ImageIcon className="h-5 w-5 text-muted-foreground" />
        )}
      </div>
      <span className="font-semibold">{name}</span>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.2 }}
    >
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted">
            {match.league_name} · {match.game_type}
          </p>
          <StatusBadge status={match.status} />
        </div>

        <div className="mt-4 space-y-3">
          {renderTeam(
            match.team_a,
            match.team_a_details?.image ?? null
          )}

          {renderTeam(
            match.team_b,
            match.team_b_details?.image ?? null
          )}
        </div>

        <div className="mt-4 flex items-center gap-1.5 text-sm text-muted">
          <Clock className="h-4 w-4" />
          Bet Closes at {formatDateTime(match.bet_close_time)}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {(["A", "B"] as const).map((s) => (
            <div
              key={s}
              className="flex items-center justify-between rounded-xl border border-border bg-elevated px-3 py-2.5"
            >
              <span className="truncate pr-2 text-sm text-muted">
                {s === "A" ? match.team_a_code : match.team_b_code}
              </span>
              <span className="font-semibold tabular-nums text-accent">
                {s === "A" ? match.odds_a : match.odds_b}x
              </span>
            </div>
          ))}
        </div>

        {upcoming ? (
          <Button className="mt-3 w-full" variant="secondary" disabled>
            Match not started at
          </Button>
        ) : (
          <Link href={`/user/match/${match.id}`} className="mt-3 block">
            <Button className="w-full">Place bet</Button>
          </Link>
        )}
      </Card>
    </motion.div>
  );
}