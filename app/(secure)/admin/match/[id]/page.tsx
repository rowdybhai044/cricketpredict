
"use client";

import {
  ArrowLeft,
  Ban,
  CalendarDays,
  Clock,
  Info,
  Pencil,
  Trophy,
  Users,
  Wallet
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
  betsByMatchAction,
  cancelMatchAction,
  clearBetsByMatchAction,
  clearCancelMatchAction,
  clearEditMatchAction,
  clearGetMatchByIDAction,
  clearRefundMatchBetsAction,
  editMatchAction,
  getMatchByIDAction,
  refundMatchBetsAction,
} from "@/store/actions";

import { BETS_BY_MATCH, MATCHES } from "@/constants";

import type {
  BetsByMatchResponse,
  GetMatchByIDResponse,
} from "@/types/matches/responses";

import { formatDateTime, inr } from "@/lib/utils";

import { toast } from "sonner";

import { CancelMatchModal } from "@/components/matches/CancelMatchModal";
import { MatchFormModal } from "@/components/matches/MatchFormModal";
import { SetWinnerModal } from "@/components/matches/SetWinnerModal";

import type {
  Match,
  MatchForm,
  Winner,
} from "@/components/matches/types";



const PAGE_SIZE = 5;

export default function AdminMatchDetailsPage() {
  const params = useParams<{ id: string }>();
  const dispatch = useAppDispatch();

  const id = params.id;

  // Match details reducer
  const {
    loading: matchLoading,
    successData: matchSuccessData,
    error: matchError,
    errorInfo: matchErrorInfo,
  } = useAppSelector((state) => state.getMatchByIDReducer);

  // Bets by match reducer
  const {
    loading: betsLoading,
    successData: betsSuccessData,
    error: betsError,
    errorInfo: betsErrorInfo,
  } = useAppSelector((state) => state.betsByMatchReducer);

  const matchResponse =
    matchSuccessData as GetMatchByIDResponse | null;

  const match = matchResponse?.data;

  const betsResponse =
    betsSuccessData as BetsByMatchResponse | null;

  const betsData = betsResponse?.data;

  const bets = betsData?.results ?? [];
  const totalBets = betsData?.count ?? 0;

  const [form, setForm] = useState<MatchForm | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [resultFor, setResultFor] = useState<Match | null>(null);
  const [winner, setWinner] = useState<Winner>("option_a");

  const [cancelFor, setCancelFor] = useState<Match | null>(null);
  const [cancelStep, setCancelStep] = useState<"confirm" | "refund">("confirm");
  const [pendingCount, setPendingCount] = useState(0);

  const {
    loading: editMatchLoading,
    successData: editMatchSuccessData,
    error: editMatchError,
    errorInfo: editMatchErrorInfo,
  } = useAppSelector((state) => state.editMatchReducer);

  const {
    loading: cancelMatchLoading,
    successData: cancelMatchSuccessData,
    error: cancelMatchError,
    errorInfo: cancelMatchErrorInfo,
  } = useAppSelector((state) => state.cancelMatchReducer);

  const {
    loading: refundMatchBetsLoading,
    successData: refundMatchBetsSuccessData,
    error: refundMatchBetsError,
    errorInfo: refundMatchBetsErrorInfo,
  } = useAppSelector((state) => state.refundMatchBetsReducer);

  const saving = editMatchLoading;

  // Fetch match details
  const fetchMatch = useCallback(() => {
    dispatch(
      getMatchByIDAction({
        endPoint: `${MATCHES}${id}/`,
      })
    );
  }, [dispatch, id]);

  // Fetch bets for selected page
  const fetchBets = useCallback(() => {
    dispatch(
      betsByMatchAction({
        endPoint: `${BETS_BY_MATCH}${id}/bets/?page=1&page_size=${PAGE_SIZE}`
      })
    );
  }, [dispatch, id]);

  const up = (p: Partial<MatchForm>) => {
    setForm((current) =>
      current ? { ...current, ...p } : current
    );
  };

  // Open edit modal
  const openEdit = (m: Match) => {
    setErrors({});

    setForm({
      id: m.id,
      title: m.title,
      aName: m.team_a,
      aCode: m.team_a_code,
      bName: m.team_b,
      bCode: m.team_b_code,
      oddsA: String(m.odds_a),
      oddsB: String(m.odds_b),
      startTime: m.start_time.slice(0, 16),
      betCloseTime: m.bet_close_time
        ? m.bet_close_time.slice(0, 16)
        : "",
      tournament: m.league_name,
      format: m.game_type,
    });
  };

  // Submit edit
  const submit = () => {
    if (!form) return;

    const e: Record<string, string> = {};

    if (!form.aName.trim()) e.aName = "Enter Team A name.";
    if (!form.bName.trim()) e.bName = "Enter Team B name.";
    if (!form.aCode.trim()) e.aCode = "Add a short code.";
    if (!form.bCode.trim()) e.bCode = "Add a short code.";
    if (!form.tournament.trim()) e.tournament = "Enter league name.";
    if (!form.format.trim()) e.format = "Enter match format.";
    if (!(Number(form.oddsA) >= 1.01)) e.oddsA = "Odds must be at least 1.01.";
    if (!(Number(form.oddsB) >= 1.01)) e.oddsB = "Odds must be at least 1.01.";
    if (!form.startTime) e.startTime = "Pick a start time.";
    if (!form.betCloseTime) e.betCloseTime = "Pick bet closing time.";

    if (
      form.startTime &&
      form.betCloseTime &&
      new Date(form.betCloseTime) >= new Date(form.startTime)
    ) {
      e.betCloseTime = "Bet closing time must be before match start time.";
    }

    setErrors(e);

    if (Object.keys(e).length) return;

    const payload = {
      title:
        form.title.trim() ||
        `${form.aName.trim()} vs ${form.bName.trim()}`,
      league_name: form.tournament.trim(),
      game_type: form.format.trim(),
      team_a: form.aName.trim(),
      team_a_code: form.aCode.trim().toUpperCase(),
      team_b: form.bName.trim(),
      team_b_code: form.bCode.trim().toUpperCase(),
      option_a: form.aName.trim(),
      option_b: form.bName.trim(),
      odds_a: form.oddsA,
      odds_b: form.oddsB,
      start_time: new Date(form.startTime).toISOString(),
      bet_close_time: new Date(form.betCloseTime).toISOString(),
    };

    dispatch(
      editMatchAction({
        endPoint: `${MATCHES}${id}/`,
        ...payload,
      })
    );
  };

  // Open winner modal
  const handleSetWinner = (m: Match) => {
    setWinner("option_a");
    setResultFor(m);
  };

  // Submit winner
  const submitWinner = () => {
    if (!resultFor) return;

    dispatch(
      editMatchAction({
        endPoint: `${MATCHES}${id}/`,
        winner,
      })
    );
  };

  // Open cancellation modal
  const handleCancel = (m: Match) => {
    dispatch(clearCancelMatchAction());
    dispatch(clearRefundMatchBetsAction());

    setCancelFor(m);
    setCancelStep("confirm");
    setPendingCount(0);
  };

  // Close cancellation modal
  const closeCancelModal = () => {
    if (cancelMatchLoading || refundMatchBetsLoading) return;

    setCancelFor(null);
    setCancelStep("confirm");
    setPendingCount(0);
  };

  // Submit cancellation
  const submitCancel = () => {
    if (!cancelFor) return;

    dispatch(
      cancelMatchAction({
        endPoint: `${MATCHES}${id}/cancel/`,
      })
    );
  };

  // Refund pending bets
  const submitRefund = () => {
    if (!cancelFor) return;

    dispatch(
      refundMatchBetsAction({
        endPoint: `${MATCHES}${id}/refund-bets/`,
      })
    );
  };

  // Edit match / winner success
  useEffect(() => {
    if (!editMatchSuccessData) return;

    toast.success(
      resultFor
        ? "Winner assigned successfully."
        : "Match updated successfully."
    );

    setForm(null);
    setResultFor(null);

    dispatch(clearEditMatchAction());

    fetchMatch();
    fetchBets();
  }, [
    editMatchSuccessData,
    resultFor,
    dispatch,
    fetchMatch,
    fetchBets,
  ]);

  // Edit match / winner error
  useEffect(() => {
    if (!editMatchError) return;

    toast.error(
      editMatchErrorInfo || "Unable to update match."
    );

    dispatch(clearEditMatchAction());
  }, [editMatchError, editMatchErrorInfo, dispatch]);

  // Cancellation success
  useEffect(() => {
    if (!cancelMatchSuccessData) return;

    toast.success("Match cancelled successfully.");

    setCancelFor(null);
    setCancelStep("confirm");
    setPendingCount(0);

    dispatch(clearCancelMatchAction());

    fetchMatch();
    fetchBets();
  }, [
    cancelMatchSuccessData,
    dispatch,
    fetchMatch,
    fetchBets,
  ]);

  // Cancellation error
  useEffect(() => {
    if (!cancelMatchError) return;

    const message =
      cancelMatchErrorInfo || "Unable to cancel match.";

    const count = message.match(/(\d+)\s+pending bet/i);

    if (count) {
      setPendingCount(Number(count[1]));
      setCancelStep("refund");
    } else {
      toast.error(message);
    }

    dispatch(clearCancelMatchAction());
  }, [cancelMatchError, cancelMatchErrorInfo, dispatch]);

  // Refund success
  useEffect(() => {
    if (!refundMatchBetsSuccessData) return;

    const refundedCount =
      refundMatchBetsSuccessData.refunded_count ?? 0;

    toast.success(`${refundedCount} bet(s) refunded successfully.`);

    setPendingCount(0);
    setCancelStep("confirm");

    dispatch(clearRefundMatchBetsAction());

    fetchMatch();
    fetchBets();
  }, [
    refundMatchBetsSuccessData,
    dispatch,
    fetchMatch,
    fetchBets,
  ]);

  // Refund error
  useEffect(() => {
    if (!refundMatchBetsError) return;

    toast.error(
      refundMatchBetsErrorInfo || "Unable to refund bets."
    );

    dispatch(clearRefundMatchBetsAction());
  }, [
    refundMatchBetsError,
    refundMatchBetsErrorInfo,
    dispatch,
  ]);

  useEffect(() => {
    dispatch(clearGetMatchByIDAction());
    dispatch(clearBetsByMatchAction());

    fetchMatch();
    fetchBets();

    return () => {
      dispatch(clearGetMatchByIDAction());
      dispatch(clearBetsByMatchAction());
    };
  }, [dispatch, fetchMatch, fetchBets]);

  if (matchLoading && !match) {
    return (
      <div className="space-y-5">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-muted" />
        <Card className="h-64 animate-pulse" />
        <Card className="h-80 animate-pulse" />
      </div>
    );
  }

  if (matchError || !match) {
    return (
      <div className="space-y-5">
        <Link
          href="/admin/matches"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to matches
        </Link>

        <Card>
          <EmptyState
            icon={<Info className="h-7 w-7" />}
            title="Unable to load match"
            hint={
              typeof matchErrorInfo === "string"
                ? matchErrorInfo
                : "Match not found or unavailable."
            }
            action={
              <Button onClick={fetchMatch}>
                Try again
              </Button>
            }
          />
        </Card>
      </div>
    );
  }

  const isCompleted = match.status === "COMPLETED";
  const canSetWinner =
    !match.winner &&
    match.status !== "CANCELLED" &&
    new Date() >= new Date(match.start_time);

  const canCancel = [
    "UPCOMING",
    "LIVE",
    "BET_CLOSED",
  ].includes(match.status);

  const currentMatch = match as Match;

  return (
    <div className="space-y-6 pb-10">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <Link
            href="/admin/matches"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft size={16} />
            Back to matches
          </Link>

          <h1 className="text-2xl font-bold">
            Match Details
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={match.status.toLowerCase()} />

          <Button
            size="sm"
            variant="outline"
            onClick={() => openEdit(currentMatch)}
          >
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </Button>

          {canSetWinner && (
            <Button
              size="sm"
              onClick={() => handleSetWinner(currentMatch)}
            >
              <Trophy className="mr-2 h-4 w-4" />
              Set Winner
            </Button>
          )}

          {canCancel && (
            <Button
              size="sm"
              variant="dangerSolid"
              // destructive
              onClick={() => handleCancel(currentMatch)}
            >
              <Ban className="mr-2 h-4 w-4" />
              Cancel
            </Button>
          )}
        </div>
      </div>

      {/* Match information */}
      <Card className="overflow-hidden p-0">
        <div className="border-b border-border bg-muted/30 px-5 py-4 text-center">
          <p className="text-sm font-semibold text-muted-foreground">
            {match.league_name}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            {match.game_type}
          </p>
        </div>

        {/* Teams */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-8 sm:px-8">
          <div className="min-w-0 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-muted text-xl font-bold sm:size-20">
              {match.team_a_code}
            </div>

            <h2 className="mt-3 break-words font-bold sm:text-xl">
              {match.team_a}
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              {match.option_a}
            </p>

            <p className="mt-2 text-sm font-bold text-primary">
              Odds: {match.odds_a}x
            </p>

            {isCompleted && match.winner === "option_a" && (
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                <Trophy size={13} />
                Winner
              </span>
            )}
          </div>

          <span className="text-xl font-black text-muted-foreground">
            VS
          </span>

          <div className="min-w-0 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-muted text-xl font-bold sm:size-20">
              {match.team_b_code}
            </div>

            <h2 className="mt-3 break-words font-bold sm:text-xl">
              {match.team_b}
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              {match.option_b}
            </p>

            <p className="mt-2 text-sm font-bold text-primary">
              Odds: {match.odds_b}x
            </p>

            {isCompleted && match.winner === "option_b" && (
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                <Trophy size={13} />
                Winner
              </span>
            )}
          </div>
        </div>

        {/* Match dates */}
        <div className="grid gap-3 border-t border-border p-4 sm:grid-cols-2 sm:p-5">
          <div className="flex items-center gap-3 rounded-xl bg-muted/40 p-3">
            <CalendarDays className="h-5 w-5 text-muted-foreground" />

            <div>
              <p className="text-xs text-muted-foreground">
                Match starts
              </p>

              <p className="text-sm font-semibold">
                {formatDateTime(match.start_time)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-muted/40 p-3">
            <Clock className="h-5 w-5 text-muted-foreground" />

            <div>
              <p className="text-xs text-muted-foreground">
                Betting closes
              </p>

              <p className="text-sm font-semibold">
                {formatDateTime(match.bet_close_time)}
              </p>
            </div>
          </div>
        </div>

        {/* Winner */}
        {isCompleted && (
          <div className="border-t border-border bg-primary/5 p-4">
            <div className="flex items-center gap-3">
              <Trophy className="h-5 w-5 text-primary" />

              <div>
                <p className="text-sm font-semibold">
                  Match winner
                </p>

                <p className="text-sm text-muted-foreground">
                  {match.winner === "option_a"
                    ? match.option_a
                    : match.winner === "option_b"
                      ? match.option_b
                      : "Not available"}
                </p>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Betting statistics */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold">
          Betting Statistics
        </h2>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            {
              label: "Total Bets",
              value: match.bet_statistics.total_bets,
              icon: Users,
            },
            {
              label: "Total Stake",
              value: inr(Number(match.bet_statistics.total_stake), false),
              icon: Wallet,
            },
            {
              label: "Pending",
              value: match.bet_statistics.pending,
              icon: Clock,
            },
            {
              label: "Won",
              value: match.bet_statistics.won,
              icon: Trophy,
            },
            {
              label: "Lost",
              value: match.bet_statistics.lost,
              icon: Users,
            },
            {
              label: "Refunded",
              value: match.bet_statistics.refunded,
              icon: Wallet,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <Card
                key={item.label}
                className="flex items-center gap-3 p-4"
              >
                <div className="rounded-lg bg-muted p-2">
                  <Icon className="h-5 w-5 text-muted-foreground" />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    {item.label}
                  </p>

                  <p className="mt-1 break-words text-lg font-bold">
                    {item.value}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Bets table */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Recent Bets</h2>
            <p className="text-sm text-muted-foreground">
              Latest 5 bets placed on this match.
            </p>
          </div>

          <Link href={`/admin/matches/${id}/bets`}>
            <Button variant="outline" size="sm">
              View All Bets ({totalBets})
            </Button>
          </Link>
        </div>

        <Card className="overflow-hidden p-0">
          {betsLoading ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              Loading bets...
            </div>
          ) : betsError ? (
            <EmptyState
              icon={<Info className="h-7 w-7" />}
              title="Unable to load bets"
              hint={
                typeof betsErrorInfo === "string"
                  ? betsErrorInfo
                  : "Please try again."
              }
              action={
                <Button onClick={fetchBets}>
                  Try again
                </Button>
              }
            />
          ) : bets.length === 0 ? (
            <EmptyState
              icon={<Users className="h-7 w-7" />}
              title="No bets yet"
              hint="No users have placed bets on this match."
            />
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-muted/40">
                    <tr>
                      <th className="px-4 py-3 font-semibold">User</th>
                      <th className="px-4 py-3 font-semibold">Option</th>
                      <th className="px-4 py-3 font-semibold">Stake</th>
                      <th className="px-4 py-3 font-semibold">Odds</th>
                      <th className="px-4 py-3 font-semibold">Payout</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Placed At</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bets.map((bet) => (
                      <tr
                        key={bet.id}
                        className="border-b border-border last:border-0"
                      >
                        <td className="px-4 py-4">
                          <p className="font-semibold">
                            {bet.user.name}
                          </p>

                          <p className="mt-1 text-xs text-muted-foreground">
                            {bet.user.mobile}
                          </p>
                        </td>

                        <td className="px-4 py-4 font-medium">
                          {bet.chosen_option === "option_a"
                            ? match.option_a
                            : match.option_b}
                        </td>

                        <td className="px-4 py-4 font-semibold">
                          {inr(Number(bet.stake), false)}
                        </td>

                        <td className="px-4 py-4">
                          {bet.odds}x
                        </td>

                        <td className="px-4 py-4 font-semibold">
                          {inr(Number(bet.potential_payout), false)}
                        </td>

                        <td className="px-4 py-4">
                          <StatusBadge status={bet.status} />
                        </td>

                        <td className="px-4 py-4 text-xs text-muted-foreground">
                          {formatDateTime(bet.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="divide-y divide-border md:hidden">
                {bets.map((bet) => (
                  <div key={bet.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-words font-semibold">
                          {bet.user.name}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {bet.user.mobile}
                        </p>
                      </div>

                      <StatusBadge status={bet.status} />
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Selected option
                        </p>

                        <p className="mt-1 font-semibold">
                          {bet.chosen_option === "option_a"
                            ? match.option_a
                            : match.option_b}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">
                          Stake
                        </p>

                        <p className="mt-1 font-semibold">
                          {inr(Number(bet.stake), false)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">
                          Odds
                        </p>

                        <p className="mt-1 font-semibold">
                          {bet.odds}x
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">
                          Potential payout
                        </p>

                        <p className="mt-1 font-semibold">
                          {inr(Number(bet.potential_payout), false)}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground">
                      Placed: {formatDateTime(bet.created_at)}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Edit Match Modal */}
      <MatchFormModal
        form={form}
        errors={errors}
        saving={saving}
        onClose={() => setForm(null)}
        onChange={up}
        onSubmit={submit}
      />

      {/* Set Winner Modal */}
      <SetWinnerModal
        match={resultFor}
        winner={winner}
        loading={editMatchLoading}
        onClose={() => setResultFor(null)}
        onWinnerChange={setWinner}
        onSubmit={submitWinner}
      />

      {/* Cancel Match Modal */}
      <CancelMatchModal
        open={!!cancelFor}
        step={cancelStep}
        pendingCount={pendingCount}
        cancelLoading={cancelMatchLoading}
        refundLoading={refundMatchBetsLoading}
        onClose={closeCancelModal}
        onStepChange={setCancelStep}
        onCancel={submitCancel}
        onRefund={submitRefund}
      />
    </div>
  );
}
