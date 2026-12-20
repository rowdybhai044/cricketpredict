"use client";

import {
  ArrowLeft,
  Ban,
  CalendarDays,
  ChevronRight,
  Clock,
  Pencil,
  RotateCcw,
  Trophy,
  Users,
  Wallet,
  XCircle
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { BETS_BY_MATCH, MATCHES, TEAMS } from "@/constants";
import { formatDateTime, inr } from "@/lib/utils";
import {
  betsByMatchAction,
  cancelMatchAction,
  clearBetsByMatchAction,
  clearCancelMatchAction,
  clearEditMatchAction,
  clearGetAllTeamsAction,
  clearGetMatchByIDAction,
  clearRefundMatchBetsAction,
  editMatchAction,
  getAllTeamsAction,
  getMatchByIDAction,
  refundMatchBetsAction,
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type {
  BetsByMatchResponse,
  GetMatchByIDResponse,
  TeamData,
} from "@/types/matches/responses";

import { errMsg } from "@/components/admin/shared";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { CancelMatchModal } from "@/components/matches/CancelMatchModal";
import { MatchFormModal } from "@/components/matches/MatchFormModal";
import { SetWinnerModal } from "@/components/matches/SetWinnerModal";
import type {
  Match,
  MatchForm,
  Winner,
} from "@/components/matches/types";
import { Skeleton } from "@/components/skeletons/skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const PAGE_SIZE = 5;

/* ------------------------------ UI helpers ------------------------------ */

function TeamPanel({
  code,
  name,
  image,
  option,
  odds,
  isWinner,
}: {
  code: string;
  name: string;
  image: string | null;
  option: string;
  odds: string | number;
  isWinner: boolean;
}) {
  return (
    <div
      className={`relative min-w-0 rounded-2xl border p-3 text-center transition-colors sm:p-5 ${isWinner
        ? "border-primary bg-primary/5 ring-2 ring-primary/30"
        : "border-border bg-elevated/60"
        }`}
    >
      {isWinner && (
        <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-primary-fg shadow">
          <Trophy size={12} />
          Winner
        </span>
      )}

      <div className="mx-auto flex size-14 items-center justify-center overflow-hidden rounded-2xl bg-surface shadow-sm ring-1 ring-border sm:size-20">
        {image ? (
          <img
            src={image}
            alt={`${name} logo`}
            className="size-full object-contain p-1"
          />
        ) : (
          <span className="text-lg font-extrabold tracking-wide sm:text-2xl">
            {code}
          </span>
        )}
      </div>

      <h2 className="mt-3 break-words text-sm font-bold sm:text-lg">
        {name}
      </h2>

      <p className="mt-0.5 truncate text-xs text-muted">{option}</p>

      <span className="mt-3 inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-primary">
        {odds}x
      </span>
    </div>
  );
}

function OptionChip({ option, label }: { option: string; label: string }) {
  const isA = option === "option_a";
  return (
    <span
      className={`inline-flex max-w-full items-center truncate rounded-full px-2.5 py-1 text-xs font-semibold ${isA ? "bg-primary/10 text-primary" : "bg-info/10 text-info"
        }`}
    >
      {label}
    </span>
  );
}

function UserAvatar({ name }: { name?: string }) {
  return (
    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
      {(name?.trim().charAt(0) || "?").toUpperCase()}
    </div>
  );
}

const isWon = (s: unknown) => String(s).toLowerCase() === "won";

/* -------------------------------- Page --------------------------------- */

export default function AdminMatchDetailsPage() {
  const params = useParams<{ id: string }>();
  const dispatch = useAppDispatch();

  const id = params.id;

  const {
    loading: matchLoading,
    successData: matchSuccessData,
    error: matchError,
    errorInfo: matchErrorInfo,
  } = useAppSelector((state) => state.getMatchByIDReducer);

  const {
    loading: betsLoading,
    successData: betsSuccessData,
    error: betsError,
    errorInfo: betsErrorInfo,
  } = useAppSelector((state) => state.betsByMatchReducer);

  const {
    loading: teamsLoading,
    successData: teamsData,
    error: teamsError,
    errorInfo: teamsErrorInfo,
  } = useAppSelector((state) => state.getAllTeamsReducer);

  const teams: TeamData[] = teamsData?.results || [];

  const matchResponse = matchSuccessData as GetMatchByIDResponse | null;
  const match = matchResponse?.data;

  const betsResponse = betsSuccessData as BetsByMatchResponse | null;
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

  const fetchMatch = useCallback(() => {
    dispatch(getMatchByIDAction({ endPoint: `${MATCHES}${id}/` }));
  }, [dispatch, id]);

  const fetchBets = useCallback(() => {
    dispatch(
      betsByMatchAction({
        endPoint: `${BETS_BY_MATCH}${id}/bets/?page=1&page_size=${PAGE_SIZE}`,
      })
    );
  }, [dispatch, id]);

  const up = (p: Partial<MatchForm>) => {
    setForm((current) => (current ? { ...current, ...p } : current));
  };

  const openEdit = (m: Match) => {
    setErrors({});

    const seed: Record<string, TeamData> = {};
    if (m.team_a_details) seed[String(m.team_a_details.id)] = m.team_a_details as TeamData;
    if (m.team_b_details) seed[String(m.team_b_details.id)] = m.team_b_details as TeamData;
    setKnownTeams((prev) => ({ ...prev, ...seed }));

    setForm({
      id: m.id,
      title: m.title,
      teamAId: String(m.team_a_details?.id ?? m.team_a_ref ?? ""),
      teamBId: String(m.team_b_details?.id ?? m.team_b_ref ?? ""),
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

  const submit = () => {
    if (!form) return;

    const e: Record<string, string> = {};

    if (!form.teamAId) e.teamAId = "Select Team A.";
    if (!form.teamBId) e.teamBId = "Select Team B.";

    if (form.teamAId && form.teamAId === form.teamBId) {
      e.teamBId = "Select two different teams.";
    }

    if (!form.tournament.trim()) e.tournament = "Enter league name.";
    if (!form.format.trim()) e.format = "Enter match format.";

    if (!(Number(form.oddsA) >= 1.01)) {
      e.oddsA = "Odds must be at least 1.01.";
    }

    if (!(Number(form.oddsB) >= 1.01)) {
      e.oddsB = "Odds must be at least 1.01.";
    }

    if (!form.startTime) e.startTime = "Pick a start time.";
    if (!form.betCloseTime) e.betCloseTime = "Pick bet closing time.";

    if (
      form.startTime &&
      form.betCloseTime &&
      new Date(form.betCloseTime) >= new Date(form.startTime)
    ) {
      e.betCloseTime =
        "Bet closing time must be before match start time.";
    }

    setErrors(e);

    if (Object.keys(e).length) return;

    const teamA = knownTeams[form.teamAId];
    const teamB = knownTeams[form.teamBId];

    const payload = {
      title:
        form.title.trim() ||
        `${teamA?.name || ""} vs ${teamB?.name || ""}`,
      league_name: form.tournament.trim(),
      game_type: form.format.trim(),
      team_a_ref: Number(form.teamAId),
      team_b_ref: Number(form.teamBId),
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

  const handleSetWinner = (m: Match) => {
    setWinner("option_a");
    setResultFor(m);
  };

  const submitWinner = () => {
    if (!resultFor) return;
    dispatch(editMatchAction({ endPoint: `${MATCHES}${id}/`, winner }));
  };

  const handleCancel = (m: Match) => {
    dispatch(clearCancelMatchAction());
    dispatch(clearRefundMatchBetsAction());
    setCancelFor(m);
    setCancelStep("confirm");
    setPendingCount(0);
  };

  const closeCancelModal = () => {
    if (cancelMatchLoading || refundMatchBetsLoading) return;
    setCancelFor(null);
    setCancelStep("confirm");
    setPendingCount(0);
  };

  const submitCancel = () => {
    if (!cancelFor) return;
    dispatch(cancelMatchAction({ endPoint: `${MATCHES}${id}/cancel/` }));
  };

  const submitRefund = () => {
    if (!cancelFor) return;
    dispatch(refundMatchBetsAction({ endPoint: `${MATCHES}${id}/refund-bets/` }));
  };

  const [knownTeams, setKnownTeams] = useState<Record<string, TeamData>>({});
  const lastTeamQuery = useRef("");

  const loadTeams = useCallback(
    (search = "") => {
      lastTeamQuery.current = search;

      const params = new URLSearchParams({ page: "1", page_size: "20" });
      if (search.trim()) params.set("search", search.trim());

      dispatch(getAllTeamsAction({ endPoint: `${TEAMS}?${params.toString()}` }));
    },
    [dispatch]
  );

  // stable: the modal debounces and calls this
  const searchTeams = useCallback(
    (query: string) => {
      if (query.trim() === lastTeamQuery.current.trim()) return;
      loadTeams(query);
    },
    [loadTeams]
  );

  useEffect(() => {
    loadTeams();
    return () => {
      dispatch(clearGetAllTeamsAction());
    };
  }, [dispatch, loadTeams]);

  useEffect(() => {
    if (!teamsError) return;
    toast.error(errMsg(teamsErrorInfo, "Unable to load teams. Please try again."));
    dispatch(clearGetAllTeamsAction());
  }, [teamsError, teamsErrorInfo, dispatch]);

  // remember every team seen so selections survive a search
  useEffect(() => {
    const results = (teamsData?.results ?? []) as TeamData[];
    if (!results.length) return;

    setKnownTeams((prev) => {
      const next = { ...prev };
      results.forEach((t) => {
        next[String(t.id)] = t;
      });
      return next;
    });
  }, [teamsData]);

  // when the form closes, restore the default (unsearched) list
  useEffect(() => {
    if (!form && lastTeamQuery.current) loadTeams();
  }, [form, loadTeams]);

  // Edit match / winner success
  useEffect(() => {
    if (!editMatchSuccessData) return;

    toast.success(
      resultFor ? "Winner assigned successfully." : "Match updated successfully."
    );

    setForm(null);
    setResultFor(null);
    dispatch(clearEditMatchAction());
    fetchMatch();
    fetchBets();
  }, [editMatchSuccessData, resultFor, dispatch, fetchMatch, fetchBets]);

  // Edit match / winner error
  useEffect(() => {
    if (!editMatchError) return;
    toast.error(editMatchErrorInfo || "Unable to update match.");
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
  }, [cancelMatchSuccessData, dispatch, fetchMatch, fetchBets]);

  // Cancellation error
  useEffect(() => {
    if (!cancelMatchError) return;

    const message = cancelMatchErrorInfo || "Unable to cancel match.";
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

    const refundedCount = refundMatchBetsSuccessData.refunded_count ?? 0;
    toast.success(`${refundedCount} bet(s) refunded successfully.`);

    setPendingCount(0);
    setCancelStep("confirm");
    dispatch(clearRefundMatchBetsAction());
    fetchMatch();
    fetchBets();
  }, [refundMatchBetsSuccessData, dispatch, fetchMatch, fetchBets]);

  // Refund error
  useEffect(() => {
    if (!refundMatchBetsError) return;
    toast.error(refundMatchBetsErrorInfo || "Unable to refund bets.");
    dispatch(clearRefundMatchBetsAction());
  }, [refundMatchBetsError, refundMatchBetsErrorInfo, dispatch]);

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

  /* ----------------------------- Loading state ---------------------------- */

  if (matchLoading && !match) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-9 w-48 rounded-xl" />
        <Skeleton className="h-80 w-full rounded-2xl" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  /* ------------------------------ Error state ----------------------------- */

  if (matchError || !match) {
    return (
      <div className="space-y-5">
        <Link
          href="/admin/matches"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to matches
        </Link>

        <Card>
          <ErrorState
            title="Unable to load match"
            description={errMsg(matchErrorInfo, "Match not found or unavailable.")}
            onRetry={fetchMatch}
          />
        </Card>
      </div>
    );
  }

  /* ------------------------------ Derived data ---------------------------- */

  const isCompleted = match.status === "COMPLETED";
  const canSetWinner =
    !match.winner &&
    !["CANCELLED", "COMPLETED"].includes(match.status) &&
    new Date(match.start_time).getTime() <= Date.now();
  const canCancel = ["UPCOMING", "LIVE", "BET_CLOSED"].includes(match.status);
  const currentMatch = match as Match;

  const s = match.bet_statistics;
  const total = Number(s.total_bets) || 0;
  const pct = (n: number) => (total ? `${(Number(n) / total) * 100}%` : "0%");

  const stats = [
    { label: "Total bets", value: s.total_bets, icon: Users, tone: "bg-info/10 text-info" },
    { label: "Total stake", value: inr(Number(s.total_stake), false), icon: Wallet, tone: "bg-primary/10 text-primary" },
    { label: "Pending", value: s.pending, icon: Clock, tone: "bg-warning/10 text-warning" },
    { label: "Won", value: s.won, icon: Trophy, tone: "bg-primary/10 text-primary" },
    { label: "Lost", value: s.lost, icon: XCircle, tone: "bg-danger/10 text-danger" },
    { label: "Refunded", value: s.refunded, icon: RotateCcw, tone: "bg-accent/10 text-accent" },
  ];

  /* --------------------------------- View --------------------------------- */

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="space-y-4">
        <Link
          href="/admin/matches"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to matches
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold">Match details</h1>
              <StatusBadge status={match.status.toLowerCase()} />
            </div>
            <p className="mt-1 truncate text-sm text-muted">{match.title}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => openEdit(currentMatch)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Button>

            {canSetWinner && (
              <Button size="sm" onClick={() => handleSetWinner(currentMatch)}>
                <Trophy className="mr-2 h-4 w-4" />
                Set winner
              </Button>
            )}

            {canCancel && (
              <Button
                size="sm"
                variant="dangerSolid"
                onClick={() => handleCancel(currentMatch)}
              >
                <Ban className="mr-2 h-4 w-4" />
                Cancel
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Match hero */}
      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-center gap-2 border-b border-border bg-gradient-to-b from-primary/10 to-transparent px-5 py-4">
          <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold shadow-sm ring-1 ring-border">
            {match.league_name}
          </span>
          <span className="rounded-full bg-elevated px-3 py-1 text-xs font-medium text-muted">
            {match.game_type}
          </span>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 pb-6 pt-8 sm:gap-4 sm:px-8">
          <TeamPanel
            code={match.team_a_details?.short_name || match.team_a_code}
            name={match.team_a_details?.name || match.team_a}
            image={match.team_a_details?.image || null}
            option={match.option_a}
            odds={match.odds_a}
            isWinner={isCompleted && match.winner === "option_a"}
          />

          <span className="flex size-9 items-center justify-center rounded-full border border-border bg-elevated text-[11px] font-black text-muted sm:size-11 sm:text-xs">
            VS
          </span>

          <TeamPanel
            code={match.team_b_details?.short_name || match.team_b_code}
            name={match.team_b_details?.name || match.team_b}
            image={match.team_b_details?.image || null}
            option={match.option_b}
            odds={match.odds_b}
            isWinner={isCompleted && match.winner === "option_b"}
          />
        </div>

        <div className="grid gap-3 border-t border-border p-4 sm:grid-cols-2 sm:p-5">
          <div className="flex items-center gap-3 rounded-xl bg-elevated p-3">
            <div className="rounded-lg bg-info/10 p-2 text-info">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted">Toss Time</p>
              <p className="text-sm font-semibold">{formatDateTime(match.start_time)}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-elevated p-3">
            <div className="rounded-lg bg-warning/10 p-2 text-warning">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted">Betting closes</p>
              <p className="text-sm font-semibold">{formatDateTime(match.bet_close_time)}</p>
            </div>
          </div>
        </div>

        {isCompleted && (
          <div className="flex items-center gap-3 border-t border-border bg-primary/5 p-4">
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted">Toss winner</p>
              <p className="text-sm font-bold">
                {match.winner === "option_a"
                  ? match.option_a
                  : match.winner === "option_b"
                    ? match.option_b
                    : "Not available"}
              </p>
            </div>
          </div>
        )}
      </Card>

      {/* Betting statistics */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">Betting statistics</h2>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.label} className="flex items-center gap-3 p-4">
                <div className={`rounded-xl p-2.5 ${item.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted">{item.label}</p>
                  <p className="mt-0.5 break-words text-lg font-bold tabular-nums">
                    {item.value}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Settlement bar */}
        {total > 0 && (
          <Card className="space-y-3 p-4">
            <div className="flex h-2.5 overflow-hidden rounded-full bg-elevated">
              <div className="bg-primary" style={{ width: pct(s.won) }} />
              <div className="bg-danger" style={{ width: pct(s.lost) }} />
              <div className="bg-warning" style={{ width: pct(s.pending) }} />
              <div className="bg-info" style={{ width: pct(s.refunded) }} />
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5"><i className="size-2 rounded-full bg-primary" />Won</span>
              <span className="inline-flex items-center gap-1.5"><i className="size-2 rounded-full bg-danger" />Lost</span>
              <span className="inline-flex items-center gap-1.5"><i className="size-2 rounded-full bg-warning" />Pending</span>
              <span className="inline-flex items-center gap-1.5"><i className="size-2 rounded-full bg-info" />Refunded</span>
            </div>
          </Card>
        )}
      </section>

      {/* Recent bets */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Recent bets</h2>
            <p className="text-sm text-muted">Latest {PAGE_SIZE} bets placed on this match.</p>
          </div>

          <Link href={`/admin/matches/${id}/bets`}>
            <Button variant="outline" size="sm">
              View all ({totalBets})
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </Link>
        </div>

        <Card className="overflow-hidden p-0">
          {betsLoading ? (
            <div className="divide-y divide-border">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-3 p-4">
                  <Skeleton className="size-9 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
              ))}
            </div>
          ) : betsError ? (
            <ErrorState
              size="sm"
              title="Unable to load bets"
              description={errMsg(betsErrorInfo, "Please try again.")}
              onRetry={fetchBets}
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
                  <thead className="border-b border-border bg-elevated text-xs uppercase tracking-wide text-muted">
                    <tr>
                      <th className="px-5 py-3 font-semibold">User</th>
                      <th className="px-5 py-3 font-semibold">Option</th>
                      <th className="px-5 py-3 font-semibold">Stake</th>
                      <th className="px-5 py-3 font-semibold">Odds</th>
                      <th className="px-5 py-3 font-semibold">Payout</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 font-semibold">Placed at</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {bets.map((bet) => (
                      <tr key={bet.id} className="transition-colors hover:bg-elevated/50">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <UserAvatar name={bet.user.name} />
                            <div className="min-w-0">
                              <p className="truncate font-semibold">{bet.user.name}</p>
                              <p className="text-xs text-muted">{bet.user.mobile}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <OptionChip
                            option={bet.chosen_option}
                            label={bet.chosen_option === "option_a" ? match.option_a : match.option_b}
                          />
                        </td>
                        <td className="px-5 py-3.5 font-semibold tabular-nums">
                          {inr(Number(bet.stake), false)}
                        </td>
                        <td className="px-5 py-3.5 tabular-nums">{bet.odds}x</td>
                        <td className={`px-5 py-3.5 font-semibold tabular-nums ${isWon(bet.status) ? "text-primary" : ""}`}>
                          {inr(Number(bet.potential_payout), false)}
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={bet.status} />
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-xs text-muted">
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
                      <div className="flex min-w-0 items-center gap-3">
                        <UserAvatar name={bet.user.name} />
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{bet.user.name}</p>
                          <p className="text-xs text-muted">{bet.user.mobile}</p>
                        </div>
                      </div>
                      <StatusBadge status={bet.status} />
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-elevated p-3 text-sm">
                      <div>
                        <p className="text-xs text-muted">Picked</p>
                        <div className="mt-1">
                          <OptionChip
                            option={bet.chosen_option}
                            label={bet.chosen_option === "option_a" ? match.option_a : match.option_b}
                          />
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted">Odds</p>
                        <p className="mt-1 font-semibold tabular-nums">{bet.odds}x</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted">Stake</p>
                        <p className="mt-1 font-semibold tabular-nums">{inr(Number(bet.stake), false)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted">Potential payout</p>
                        <p className={`mt-1 font-semibold tabular-nums ${isWon(bet.status) ? "text-primary" : ""}`}>
                          {inr(Number(bet.potential_payout), false)}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-muted">Placed {formatDateTime(bet.created_at)}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </section>

      {/* Modals */}
      <MatchFormModal
        form={form}
        errors={errors}
        saving={saving}
        teams={teams}
        knownTeams={knownTeams}
        teamsLoading={teamsLoading}
        onSearchTeams={searchTeams}
        onClose={() => setForm(null)}
        onChange={up}
        onSubmit={submit}
      />

      <SetWinnerModal
        match={resultFor}
        winner={winner}
        loading={editMatchLoading}
        onClose={() => setResultFor(null)}
        onWinnerChange={setWinner}
        onSubmit={submitWinner}
      />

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