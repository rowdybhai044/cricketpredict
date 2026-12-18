"use client";

import { motion } from "framer-motion";
import { Check, Clock, Info } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { LIMITS, MATCH_BY_ID } from "@/constants";
import {
  cn,
  formatDateTime,
  formatTimeRemaining,
  inr
} from "@/lib/utils";
import {
  clearGetMatchByIDAction,
  clearPlaceBetAction,
  getMatchByIDAction,
  placeBetAction
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { PlaceBetPayload } from "@/types/matches/payloads";
import { GetMatchByIDResponse } from "@/types/matches/responses";

import { ErrorState } from "@/components/common/error-state";
import { EmptyState } from "@/components/common/empty-state";
import { Skeleton } from "@/components/skeletons/skeleton";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { SuccessCheck } from "@/components/ui/success-check";
import { PageHeader } from "@/components/user/page-header";

function Countdown({
  target,
  onExpire,
}: {
  target: string;
  onExpire: () => void;
}) {
  const [remaining, setRemaining] = useState("");

  useEffect(() => {
    let expired = false;

    const update = () => {
      const timeLeft = new Date(target).getTime() - Date.now();

      if (timeLeft <= 0) {
        setRemaining("0 seconds");

        if (!expired) {
          expired = true;
          onExpire();
        }

        return;
      }

      setRemaining(formatTimeRemaining(target));
    };

    update();

    const timer = setInterval(update, 1000);

    return () => clearInterval(timer);
  }, [target, onExpire]);

  return (
    <span className="font-semibold tabular-nums">
      {remaining}
    </span>
  );
}

export default function PlaceBet() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [error, setError] = useState("");
  const [match, setMatch] = useState<GetMatchByIDResponse["data"] | null>(null);

  const [bettingExpired, setBettingExpired] = useState(false);

  const handleBettingExpired = useCallback(() => {
    setConfirm(false);
    setBettingExpired(true);
  }, []);

  const backHandled = useRef(false);

  useEffect(() => {
    if (!bettingExpired) return;

    // Add a history entry so Back can be handled while the modal is open.
    window.history.pushState(
      { bettingExpired: true },
      "",
      window.location.href
    );

    const handleBack = () => {
      router.replace("/user/matches");
    };

    window.addEventListener("popstate", handleBack);

    return () => {
      window.removeEventListener("popstate", handleBack);
    };
  }, [bettingExpired, router]);

  useEffect(() => {
    if (
      match?.status === "LIVE" &&
      match.bet_close_time &&
      Date.now() >= new Date(match.bet_close_time).getTime()
    ) {
      setBettingExpired(true);
    }
  }, [match]);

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

  const [balance, setBalance] = useState(0);

  useEffect(() => {
    const storedWallet = localStorage.getItem("wallet");
    setBalance(Number(storedWallet) || 0);
  }, []);

  const [pick, setPick] = useState<"A" | "B" | null>(null);
  const [stakeStr, setStakeStr] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false);

  // Fetch match details
  useEffect(() => {
    if (!id) return;

    dispatch(
      getMatchByIDAction({
        endPoint: `${MATCH_BY_ID}${id}/`,
      })
    );

    return () => {
      dispatch(clearGetMatchByIDAction());
    };
  }, [dispatch, id]);

  // Match API success
  useEffect(() => {
    if (matchSuccessData?.data) {
      setMatch(matchSuccessData.data);
    }
  }, [matchSuccessData]);

  // Match API error
  useEffect(() => {
    if (matchError) {
      setError(
        matchErrorInfo || "Unable to fetch match details. Please try again."
      );
    }
  }, [matchError, matchErrorInfo]);

  // Place bet API success
  useEffect(() => {
    if (!betSuccessData) return;

    const newBalance = Number(betSuccessData.new_balance);

    if (Number.isFinite(newBalance)) {
      setBalance(newBalance);
      localStorage.setItem("wallet", String(newBalance));
    }

    setDone(true);
    setConfirm(false);

    toast.success(
      betSuccessData.message || "Bet placed successfully"
    );

    const timer = setTimeout(() => {
      dispatch(clearPlaceBetAction());
      router.push("/user/my-bets");
    }, 1600);

    return () => clearTimeout(timer);
  }, [betSuccessData, dispatch, router]);

  // Place bet API error
  useEffect(() => {
    if (!betError) return;

    toast.error(
      betErrorInfo || "Unable to place bet. Please try again."
    );

    dispatch(clearPlaceBetAction());
  }, [betError, betErrorInfo, dispatch]);

  // API-based match values
  const isMatchClosed =
    match?.status === "BET_CLOSED" ||
    match?.status === "COMPLETED" ||
    match?.status === "CANCELLED";

  const bettingNotOpen = match?.status === "UPCOMING";

  const closed =
    !match ||
    isMatchClosed ||
    bettingNotOpen ||
    bettingExpired;

  const stake = Number(stakeStr) || 0;

  const odds = pick
    ? Number(pick === "A" ? match?.odds_a : match?.odds_b)
    : 0;

  const payout = stake * odds;

  const insufficient = stake > balance;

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

  const max = Math.min(balance, LIMITS.maxStake);

  // API-based option label
  const getOptionLabel = (option: "A" | "B") => {
    if (!match) return "";

    return option === "A" ? match.option_a : match.option_b;
  };

  // Submit bet through API
  const confirmBet = () => {
    if (!match || !pick || !valid || betLoading) return;

    const payload: PlaceBetPayload = {
      match_id: match.id,
      chosen_option: pick === "A" ? "option_a" : "option_b",
      stake: stake.toFixed(2),
    };

    dispatch(placeBetAction(payload));
  };

  if (matchLoading && !match) {
    return (
      <>
        <PageHeader title="Place bet" />

        <div
          className="space-y-5 px-4 pt-4"
          role="status"
          aria-label="Loading match details"
        >
          <Card className="space-y-5 p-4">
            <div className="flex justify-between">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>

            <div className="flex items-center justify-around py-5">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-4 w-6" />
              <Skeleton className="h-5 w-20" />
            </div>

            <Skeleton className="h-10 w-full" />
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </div>

          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-36 w-full rounded-2xl" />
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title="Place bet" />

        <ErrorState
          title="Unable to load match"
          description={error}
          onRetry={() => {
            setError("");

            dispatch(
              getMatchByIDAction({
                endPoint: `${MATCH_BY_ID}${id}/`,
              })
            );
          }}
        />
      </>
    );
  }

  if (!match) {
    return (
      <>
        <PageHeader title="Place bet" />

        <EmptyState
          icon={<Info className="h-7 w-7" />}
          title="Match not found"
          hint="It may have been removed."
          action={
            <Link href="/user/matches">
              <Button>Back to matches</Button>
            </Link>
          }
        />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Place bet" />
      <div className="space-y-5 px-4 pb-32 pt-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted">
              {match.league_name} · {match.game_type}
            </p>
            <StatusBadge status={match.status.toLowerCase()} />
          </div>

          <div className="mt-4 flex items-center justify-around text-center">
            <div className="flex flex-col items-center gap-2">
              <span className="text-sm font-semibold">{match.team_a}</span>
              <span className="text-xs text-muted">{match.team_a_code}</span>
            </div>

            <span className="text-xs font-medium text-muted">vs</span>

            <div className="flex flex-col items-center gap-2">
              <span className="text-sm font-semibold">{match.team_b}</span>
              <span className="text-xs text-muted">{match.team_b_code}</span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl bg-elevated px-3 py-2.5 text-sm">
            <span className="flex items-center gap-1.5 text-muted">
              <Clock className="h-4 w-4" />
              {formatDateTime(match.start_time)}
            </span>

            {match.status === "LIVE" && match.bet_close_time && (
              <span className="text-muted">
                Betting closes in{" "}
                <Countdown
                  target={match.bet_close_time}
                  onExpire={handleBettingExpired}
                />
              </span>
            )}
          </div>
        </Card>

        {closed ? (
          <EmptyState
            icon={<Info className="h-7 w-7" />}
            title={
              bettingNotOpen
                ? "Betting is not open yet"
                : "Betting is closed"
            }
            hint={
              bettingNotOpen
                ? "You can place your bet when the match goes live."
                : "This match is no longer taking bets."
            }
          />
        ) : (
          <>
            <section>
              <div className="grid grid-cols-2 gap-3">
                {(["A", "B"] as const).map((s) => {
                  const on = pick === s;
                  const optionOdds = Number(
                    s === "A" ? match.odds_a : match.odds_b
                  );

                  return (
                    <motion.button
                      key={s}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setPick(s)}
                      aria-pressed={on}
                      className={cn(
                        "relative rounded-2xl border-2 p-4 text-left transition-colors",
                        on
                          ? "border-primary bg-primary/10"
                          : "border-border bg-surface"
                      )}
                    >
                      {on && (
                        <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                      )}

                      <p className="mt-3 line-clamp-1 text-sm font-medium">
                        {getOptionLabel(s)}
                      </p>

                      <p className="mt-0.5 text-2xl font-bold tabular-nums text-accent">
                        {optionOdds.toFixed(2)}x
                      </p>
                    </motion.button>
                  );
                })}
              </div>
            </section>

            <section>
              <h2 className="mb-3 text-[17px] font-semibold">Your stake</h2>
              <div className={cn("flex items-center rounded-2xl border bg-elevated px-4", errorMessage ? "border-danger" : "border-border focus-within:border-primary")}>
                <span className="text-2xl font-semibold text-muted">₹</span>
                <input inputMode="numeric" aria-label="Stake amount" placeholder="0" value={stakeStr} onChange={(e) => setStakeStr(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="h-16 w-full bg-transparent px-2 text-3xl font-bold tabular-nums outline-none placeholder:text-muted/40 focus-visible:ring-0 focus-visible:ring-offset-0" />
              </div>
              <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
                {[100, 500, 1000, 2000].map((v) => (
                  <button key={v} onClick={() => setStakeStr(String(v))} className="shrink-0 rounded-full border border-border px-4 py-1.5 text-sm font-medium tabular-nums hover:bg-elevated">₹{v.toLocaleString("en-IN")}</button>
                ))}
                <button onClick={() => setStakeStr(String(max))} className="shrink-0 rounded-full border border-primary/50 px-4 py-1.5 text-sm font-semibold text-primary">Max</button>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className={errorMessage ? "text-danger" : "text-muted"}>
                  {errorMessage || `Min ${inr(LIMITS.minStake, false)} · Max ${inr(LIMITS.maxStake, false)}`}
                  {insufficient && <> <Link href="/wallet/deposit" className="font-semibold underline">Deposit</Link></>}
                </span>
                <span className="text-muted">Available: <span className="tabular-nums">{inr(balance, false)}</span></span>
              </div>
            </section>

            <Card className="space-y-2.5 p-4 text-sm">
              <div className="flex justify-between"><span className="text-muted">Stake</span><span className="tabular-nums">{inr(stake, false)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Odds</span><span className="tabular-nums">{odds ? `${odds.toFixed(2)}x` : "—"}</span></div>
              <div className="h-px bg-border" />
              <div className="flex items-center justify-between">
                <span className="font-medium">Potential win</span>
                <AnimatedNumber value={valid ? payout : 0} className="text-xl font-bold tabular-nums text-accent" />
              </div>
            </Card>
          </>
        )}
      </div>

      {!closed && (
        <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-border bg-background/95 p-4 pb-safe backdrop-blur">
          <Button
            className="w-full"
            disabled={!valid || betLoading}
            onClick={() => setConfirm(true)}
          >
            {betLoading
              ? "Placing bet..."
              : `Confirm bet${valid ? ` · ${inr(stake, false)}` : ""}`}
          </Button>
        </div>
      )}

      <Modal open={confirm} onClose={() => !done && setConfirm(false)} variant="drawer" title={done ? undefined : "Review your bet"}
        footer={!done && (<>
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setConfirm(false)}
          >
            Edit
          </Button>
          <Button
            className="flex-1"
            disabled={betLoading}
            loading={betLoading}
            onClick={confirmBet}
          >
            Place bet
          </Button>
        </>)}>
        {done ? (
          <div className="flex flex-col items-center py-8 text-center">
            <SuccessCheck />
            <p className="mt-4 text-lg font-semibold">Bet placed</p>
            <p className="mt-1 text-sm text-muted">Taking you to My Bets…</p>
          </div>
        ) : (
          <div className="space-y-3 pb-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Match</span>
              <span className="font-medium">
                {match.team_a_code} vs {match.team_b_code}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted">Your pick</span>
              <span className="font-medium">
                {pick && getOptionLabel(pick)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted">Stake</span>
              <span className="tabular-nums">{inr(stake, false)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Odds</span>
              <span className="tabular-nums">{odds.toFixed(2)}x</span>
            </div>
            <div className="flex justify-between border-t border-border pt-3">
              <span className="font-medium">Potential win</span>
              <span className="font-bold tabular-nums text-accent">{inr(payout)}</span>
            </div>
            <p className="rounded-xl bg-warning/10 p-3 text-xs text-warning">
              Bets can&apos;t be cancelled after confirmation.
            </p>
          </div>
        )}
      </Modal>

      <Modal
        open={bettingExpired}
        onClose={() => router.replace("/user/matches")}
        title="Betting Time Finished"
        footer={
          <Button
            className="w-full"
            onClick={() => router.replace("/user/matches")}
          >
            Explore More Matches
          </Button>
        }
      >
        <div className="flex flex-col items-center py-5 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-warning/10">
            <Clock className="h-7 w-7 text-warning" />
          </div>

          <p className="text-sm text-muted">
            The betting time for this match has ended.
            Explore more matches to place your next bet.
          </p>
        </div>
      </Modal>
    </>
  );
}
