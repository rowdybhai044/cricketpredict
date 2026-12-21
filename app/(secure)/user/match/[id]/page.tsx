"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock, Info, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { LIMITS, MATCH_BY_ID } from "@/constants";
import { cn, formatDateTime, formatTimeRemaining, inr } from "@/lib/utils";
import {
  clearGetMatchByIDAction,
  clearPlaceBetAction,
  getMatchByIDAction,
  placeBetAction,
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { PlaceBetPayload } from "@/types/matches/payloads";
import { GetMatchByIDResponse } from "@/types/matches/responses";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Skeleton } from "@/components/skeletons/skeleton";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BetConfirmationModal } from "@/components/user/bet-confirmation-modal";
import { BettingExpiredModal } from "@/components/user/betting-expired-modal";
import { PageHeader } from "@/components/user/page-header";

type MatchDetail = GetMatchByIDResponse["data"];

const toMessage = (info: unknown, fallback: string) =>
  typeof info === "string" && info ? info : fallback;

/* -------------------------------- helpers -------------------------------- */

function Countdown({ target, onExpire }: { target: string; onExpire: () => void }) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    let expired = false;
    let timer: ReturnType<typeof setInterval> | undefined;

    const tick = () => {
      const ms = new Date(target).getTime() - Date.now();
      setLeft(Math.max(ms, 0));

      if (ms <= 0) {
        if (timer) clearInterval(timer);
        if (!expired) {
          expired = true;
          onExpire();
        }
      }
    };

    tick();
    timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [target, onExpire]);

  if (left === null) return null;

  return (
    <span className={cn("font-semibold tabular-nums", left < 5 * 60_000 && "text-warning")}>
      {left <= 0 ? "0 seconds" : formatTimeRemaining(target)}
    </span>
  );
}

function Logo({
  image,
  code,
  name,
  className,
}: {
  image?: string | null;
  code: string;
  name: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-elevated to-surface ring-1 ring-border",
        className
      )}
    >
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
  );
}

function PlaceBetSkeleton() {
  return (
    <>
      <PageHeader title="Place bet" />

      <div className="space-y-5 px-4 pt-4" role="status" aria-busy="true">
        <span className="sr-only">Loading match details</span>

        <Card className="space-y-5 p-4">
          <div className="flex justify-between">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="size-14 rounded-2xl" />
              <Skeleton className="h-4 w-16" />
            </div>
            <Skeleton variant="circle" className="size-8" />
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="size-14 rounded-2xl" />
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
          <Skeleton className="h-10 w-full rounded-xl" />
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-36 w-full rounded-2xl" />
      </div>
    </>
  );
}

/* ---------------------------------- page --------------------------------- */

export default function PlaceBet() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [error, setError] = useState("");
  const [balance, setBalance] = useState(0);

  const [pick, setPick] = useState<"A" | "B" | null>(null);
  const [stakeStr, setStakeStr] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false);
  const [bettingExpired, setBettingExpired] = useState(false);

  const {
    loading: matchLoading,
    successData: matchSuccessData,
    error: matchError,
    errorInfo: matchErrorInfo,
  } = useAppSelector((state) => state.getMatchByIDReducer);

  const {
    loading: betLoading,
    successData: betSuccessData,
    error: betError,
    errorInfo: betErrorInfo,
  } = useAppSelector((state) => state.placeBetReducer);

  const handleBettingExpired = useCallback(() => {
    setConfirm(false);
    setBettingExpired(true);
  }, []);

  // a stale "bet placed" from an earlier visit must never fire here
  useEffect(() => {
    dispatch(clearPlaceBetAction());
    return () => {
      dispatch(clearPlaceBetAction());
    };
  }, [dispatch]);

  useEffect(() => {
    setBalance(Number(localStorage.getItem("wallet")) || 0);
  }, []);

  const fetchMatch = useCallback(() => {
    if (!id) return;
    setError("");
    dispatch(getMatchByIDAction({ endPoint: `${MATCH_BY_ID}${id}/` }));
  }, [dispatch, id]);

  useEffect(() => {
    setMatch(null);
    fetchMatch();
    return () => {
      dispatch(clearGetMatchByIDAction());
    };
  }, [dispatch, fetchMatch]);

  useEffect(() => {
    if (!matchSuccessData) return;

    if (matchSuccessData.data) {
      setMatch(matchSuccessData.data);
      setError("");
    } else {
      setError("Match not found. It may have been removed.");
    }
  }, [matchSuccessData]);

  useEffect(() => {
    if (!matchError) return;
    setError(toMessage(matchErrorInfo, "Unable to fetch match details. Please try again."));
  }, [matchError, matchErrorInfo]);

  // already past the close time when the page loads
  useEffect(() => {
    if (
      match?.status === "LIVE" &&
      match.bet_close_time &&
      Date.now() >= new Date(match.bet_close_time).getTime()
    ) {
      setBettingExpired(true);
    }
  }, [match]);

  // Back button while the expired modal is open
  useEffect(() => {
    if (!bettingExpired) return;

    window.history.pushState({ bettingExpired: true }, "", window.location.href);
    const handleBack = () => router.replace("/user/matches");

    window.addEventListener("popstate", handleBack);
    return () => window.removeEventListener("popstate", handleBack);
  }, [bettingExpired, router]);

  // bet placed
  useEffect(() => {
    if (!betSuccessData) return;

    const newBalance = Number(betSuccessData.new_balance);
    if (Number.isFinite(newBalance)) {
      setBalance(newBalance);
      localStorage.setItem("wallet", String(newBalance));
    }

    setDone(true);
    setConfirm(false);
    toast.success(betSuccessData.message || "Bet placed successfully");

    const timer = setTimeout(() => {
      dispatch(clearPlaceBetAction());
      router.push("/user/my-bets");
    }, 1600);

    return () => clearTimeout(timer);
  }, [betSuccessData, dispatch, router]);

  useEffect(() => {
    if (!betError) return;
    toast.error(toMessage(betErrorInfo, "Unable to place bet. Please try again."));
    dispatch(clearPlaceBetAction());
  }, [betError, betErrorInfo, dispatch]);

  /* ------------------------------ derived values ----------------------------- */

  const bettingNotOpen = match?.status === "UPCOMING";
  const isMatchClosed =
    match?.status === "BET_CLOSED" ||
    match?.status === "COMPLETED" ||
    match?.status === "CANCELLED";
  const closed = !match || isMatchClosed || bettingNotOpen || bettingExpired;

  const stake = Number(stakeStr) || 0;
  const odds = pick ? Number(pick === "A" ? match?.odds_a : match?.odds_b) : 0;
  const payout = stake * odds;
  const insufficient = stake > balance;
  const max = Math.min(balance, LIMITS.maxStake);

  const errorMessage =
    stakeStr && stake < LIMITS.minStake
      ? `Minimum stake is ${inr(LIMITS.minStake, false)}.`
      : stake > LIMITS.maxStake
        ? `Maximum stake is ${inr(LIMITS.maxStake, false)}.`
        : insufficient
          ? "Insufficient balance."
          : "";

  const valid =
    !!pick &&
    !!match &&
    match.status === "LIVE" &&
    !bettingExpired &&
    stake >= LIMITS.minStake &&
    stake <= LIMITS.maxStake &&
    !insufficient &&
    !betLoading;

  const hint = errorMessage || (!pick ? "Pick a team to continue" : !stakeStr ? "Enter your stake" : "");

  const getOptionLabel = (option: "A" | "B") => {
    if (!match) return "";
    return option === "A" ? match.option_a : match.option_b;
  };

  const confirmBet = () => {
    if (!match || !pick || !valid || betLoading) return;

    const payload: PlaceBetPayload = {
      match_id: match.id,
      chosen_option: pick === "A" ? "option_a" : "option_b",
      stake: stake.toFixed(2),
    };

    dispatch(placeBetAction(payload));
  };

  /* --------------------------------- states --------------------------------- */

  if (!match && !error) return <PlaceBetSkeleton />;

  if (error && !match) {
    return (
      <>
        <PageHeader title="Place bet" />
        <ErrorState
          title="Unable to load match"
          description={error}
          onRetry={fetchMatch}
          retrying={matchLoading}
          action={
            <Link href="/user/matches">
              <Button size="sm" variant="ghost">
                Back to matches
              </Button>
            </Link>
          }
        />
      </>
    );
  }

  if (!match) return null;

  const sides = [
    {
      key: "A" as const,
      name: match.team_a,
      code: match.team_a_details?.short_name || match.team_a_code,
      image: match.team_a_details?.image ?? null,
      odds: Number(match.odds_a),
    },
    {
      key: "B" as const,
      name: match.team_b,
      code: match.team_b_details?.short_name || match.team_b_code,
      image: match.team_b_details?.image ?? null,
      odds: Number(match.odds_b),
    },
  ];

  return (
    <>
      <PageHeader title="Place bet" />

      <div className="space-y-5 px-4 pb-40 pt-4">
        {/* Match */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="overflow-hidden p-0">
            <div className="flex items-center justify-between gap-2 border-b border-border bg-gradient-to-b from-primary/10 to-transparent px-4 py-3">
              <p className="min-w-0 truncate text-xs text-muted">
                {match.league_name} · {match.game_type}
              </p>
              <StatusBadge status={match.status.toLowerCase()} />
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-3 px-4 py-5">
              {sides.map((s, i) => (
                <div key={s.key} className={cn("contents")}>
                  {i === 1 && (
                    <span className="mt-4 flex size-8 items-center justify-center rounded-full border border-border bg-elevated text-[10px] font-black text-muted">
                      VS
                    </span>
                  )}
                  <div className="flex min-w-0 flex-col items-center text-center">
                    <Logo image={s.image} code={s.code} name={s.name} />
                    <p className="mt-2 w-full truncate text-sm font-bold">{s.code}</p>
                    <p className="w-full truncate text-xs text-muted">{s.name}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mx-4 mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl bg-elevated px-3 py-2.5 text-sm">
              <span className="flex items-center gap-1.5 text-muted">
                <Clock className="h-4 w-4" />
                {formatDateTime(match.start_time)}
              </span>

              {match.status === "LIVE" && match.bet_close_time && !bettingExpired && (
                <span className="text-muted">
                  Betting closes in{" "}
                  <Countdown target={match.bet_close_time} onExpire={handleBettingExpired} />
                </span>
              )}
            </div>
          </Card>
        </motion.div>

        {closed ? (
          <EmptyState
            icon={<Info className="h-7 w-7" />}
            title={bettingNotOpen ? "Betting is not open yet" : "Betting is closed"}
            hint={
              bettingNotOpen
                ? "You can place your bet when the match goes live."
                : "This match is no longer taking bets."
            }
            action={
              <Link href="/user/matches">
                <Button variant="outline" size="sm">
                  Back to matches
                </Button>
              </Link>
            }
          />
        ) : (
          <>
            {/* Pick */}
            <section>
              <h2 className="mb-3 text-[17px] font-semibold">Who wins the toss?</h2>

              <div className="grid grid-cols-2 gap-3">
                {sides.map((s) => {
                  const on = pick === s.key;

                  return (
                    <motion.button
                      key={s.key}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setPick(s.key)}
                      aria-pressed={on}
                      className={cn(
                        "relative flex flex-col items-center rounded-2xl border-2 p-4 text-center transition-all duration-200",
                        on
                          ? "border-primary bg-primary/10 shadow-md shadow-primary/10"
                          : "border-border bg-surface hover:border-primary/40"
                      )}
                    >
                      <AnimatePresence>
                        {on && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            transition={{ type: "spring", stiffness: 500, damping: 25 }}
                            className="absolute right-2.5 top-2.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-fg"
                          >
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          </motion.span>
                        )}
                      </AnimatePresence>

                      <Logo image={s.image} code={s.code} name={s.name} className="size-12" />
                      <p className="mt-2 w-full truncate text-sm font-semibold">
                        {getOptionLabel(s.key)}
                      </p>
                      <p className="mt-0.5 text-2xl font-bold tabular-nums text-accent">
                        {s.odds.toFixed(2)}x
                      </p>
                    </motion.button>
                  );
                })}
              </div>
            </section>

            {/* Stake */}
            <section>
              <h2 className="mb-3 text-[17px] font-semibold">Your stake</h2>

              <div
                className={cn(
                  "flex items-center rounded-2xl border bg-elevated px-4 transition-colors",
                  errorMessage ? "border-danger" : "border-border focus-within:border-primary"
                )}
              >
                <span className="text-2xl font-semibold text-muted">₹</span>
                <input
                  inputMode="numeric"
                  aria-label="Stake amount"
                  aria-invalid={!!errorMessage}
                  placeholder="0"
                  value={stakeStr}
                  onChange={(e) => setStakeStr(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="h-16 w-full bg-transparent px-2 text-3xl font-bold tabular-nums outline-none placeholder:text-muted/40 focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>

              <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
                {[100, 500, 1000, 2000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    disabled={v > max}
                    onClick={() => setStakeStr(String(v))}
                    className={cn(
                      "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium tabular-nums transition-all active:scale-95 disabled:opacity-40",
                      stake === v
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:bg-elevated"
                    )}
                  >
                    ₹{v.toLocaleString("en-IN")}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={max < LIMITS.minStake}
                  onClick={() => setStakeStr(String(max))}
                  className="shrink-0 rounded-full border border-primary/50 px-4 py-1.5 text-sm font-semibold text-primary transition-all active:scale-95 disabled:opacity-40"
                >
                  Max
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 text-xs">
                <span className={errorMessage ? "text-danger" : "text-muted"}>
                  {errorMessage ||
                    `Min ${inr(LIMITS.minStake, false)} · Max ${inr(LIMITS.maxStake, false)}`}
                  {insufficient && (
                    <>
                      {" "}
                      <Link href="/user/wallet/deposit" className="font-semibold underline">
                        Deposit
                      </Link>
                    </>
                  )}
                </span>

                <span className="inline-flex shrink-0 items-center gap-1 text-muted">
                  <Wallet className="h-3.5 w-3.5" />
                  <span className="tabular-nums">{inr(balance, false)}</span>
                </span>
              </div>
            </section>

            {/* Summary */}
            <Card className="space-y-2.5 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Stake</span>
                <span className="tabular-nums">{inr(stake, false)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Odds</span>
                <span className="tabular-nums">{odds ? `${odds.toFixed(2)}x` : "—"}</span>
              </div>
              <div className="h-px bg-border" />
              <div className="flex items-center justify-between">
                <span className="font-medium">Potential win</span>
                <AnimatedNumber
                  value={valid ? payout : 0}
                  className="text-xl font-bold text-accent"
                />
              </div>
            </Card>
          </>
        )}
      </div>

      {!closed && (
        <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-border bg-background/95 p-4 pb-safe backdrop-blur">
          <AnimatePresence mode="wait" initial={false}>
            {hint && (
              <motion.p
                key={hint}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className={cn(
                  "mb-2 text-center text-xs",
                  errorMessage ? "text-danger" : "text-muted"
                )}
              >
                {hint}
              </motion.p>
            )}
          </AnimatePresence>

          <Button className="w-full" disabled={!valid} onClick={() => setConfirm(true)}>
            {`Confirm bet${valid ? ` · ${inr(stake, false)}` : ""}`}
          </Button>
        </div>
      )}

      <BetConfirmationModal
        open={confirm}
        done={done}
        loading={betLoading}
        match={match}
        pick={pick}
        stake={stake}
        odds={odds}
        payout={payout}
        balance={balance}
        getOptionLabel={getOptionLabel}
        onClose={() => setConfirm(false)}
        onConfirm={confirmBet}
      />

      <BettingExpiredModal open={bettingExpired} onClose={() => router.replace("/user/matches")} />
    </>
  );
}