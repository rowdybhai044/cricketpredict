"use client";

import { motion } from "framer-motion";
import { ArrowRight, Clock, Target } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn, formatDateTime } from "@/lib/utils";
import { MatchData } from "@/types/matches/responses";

/** ms until `iso`; null until mounted (avoids a hydration mismatch). */
function useTimeLeft(iso?: string | null) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  if (!iso || now === null) return null;
  return new Date(iso).getTime() - now;
}

function formatLeft(ms: number) {
  const m = Math.floor(ms / 60000);
  if (m < 1) return "less than a minute";
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  const mm = m % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${mm}m`;
  return `${mm}m`;
}

function Team({
  name,
  code,
  image,
  odds,
}: {
  name: string;
  code: string;
  image: string | null;
  odds: string | number;
}) {
  return (
    <div className="flex min-w-0 flex-col items-center text-center">
      <div className="relative flex size-14 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-elevated to-surface ring-1 ring-border">
        {image ? (
          <Image
            src={image}
            alt={`${name} logo`}
            fill
            sizes="56px"
            unoptimized
            className="object-contain p-2"
          />
        ) : (
          <span className="text-sm font-extrabold tracking-wide text-muted">{code}</span>
        )}
      </div>

      <p className="mt-2 w-full truncate text-sm font-bold">{code}</p>
      <p className="w-full truncate text-xs text-muted">{name}</p>

      <span className="mt-2 rounded-xl border border-border bg-elevated px-3 py-1 text-sm font-bold tabular-nums text-accent">
        {odds}x
      </span>
    </div>
  );
}

export function MatchCard({ match, index = 0 }: { match: MatchData; index?: number }) {
  const live = match.status === "LIVE";
  const upcoming = match.status === "UPCOMING";

  const left = useTimeLeft(match.bet_close_time);
  const urgent = live && left !== null && left > 0 && left < 15 * 60_000;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.3), duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      <Card className="overflow-hidden p-0 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg motion-reduce:hover:translate-y-0">
        {live && (
          <span className="block h-1 bg-gradient-to-r from-primary via-primary/60 to-transparent" />
        )}

        <div className="p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="min-w-0 truncate text-xs text-muted">
              {match.league_name} · {match.game_type}
            </p>

            {live ? (
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-danger/10 px-2.5 py-1 text-[11px] font-bold text-danger">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-danger opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-danger" />
                </span>
                LIVE
              </span>
            ) : (
              <StatusBadge status={match.status} />
            )}
          </div>

          <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-start gap-3">
            <Team
              name={match.team_a}
              code={match.team_a_details?.short_name || match.team_a_code}
              image={match.team_a_details?.image ?? null}
              odds={match.odds_a}
            />

            <span className="mt-4 flex size-8 items-center justify-center rounded-full border border-border bg-elevated text-[10px] font-black text-muted">
              VS
            </span>

            <Team
              name={match.team_b}
              code={match.team_b_details?.short_name || match.team_b_code}
              image={match.team_b_details?.image ?? null}
              odds={match.odds_b}
            />
          </div>

          <div
            className={cn(
              "mt-5 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm",
              urgent ? "bg-warning/10 text-warning" : "bg-elevated text-muted"
            )}
          >
            <Clock className="h-4 w-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">
              {upcoming
                ? `Toss at ${formatDateTime(match.start_time)}`
                : live && left !== null && left > 0
                  ? `Bet closes in ${formatLeft(left)}`
                  : `Bet closes ${formatDateTime(match.bet_close_time)}`}
            </span>
            {urgent && (
              <span className="relative flex size-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-warning opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-warning" />
              </span>
            )}
          </div>

          {live ? (
            <Link href={`/user/match/${match.id}`} className="mt-3 block">
              <Button className="w-full">
                <Target className="mr-2 h-4 w-4" />
                Place bet
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          ) : (
            <Button className="mt-3 w-full" variant="secondary" disabled>
              {upcoming ? "Not started yet" : "Betting closed"}
            </Button>
          )}
        </div>
      </Card>
    </motion.div>
  );
}