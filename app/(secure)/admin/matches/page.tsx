"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarClock,
  CheckCircle2,
  CircleDot,
  LayoutList,
  Plus,
  Radio
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { MATCHES, TEAMS } from "@/constants";
import {
  cancelMatchAction,
  clearCancelMatchAction,
  clearCreateMatchAction,
  clearEditMatchAction,
  clearGetAllMatchesAction,
  clearGetAllTeamsAction,
  clearRefundMatchBetsAction,
  createMatchAction,
  editMatchAction,
  getAllMatchesAction,
  getAllTeamsAction,
  refundMatchBetsAction,
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { TeamData } from "@/types/matches/responses";
import { GetAllMatchesResponse } from "@/types/matches/responses";

import {
  PageHeader,
  StatTile,
  errMsg,
  listVariants,
} from "@/components/admin/shared";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Pagination } from "@/components/common/pagination";
import { CancelMatchModal } from "@/components/matches/CancelMatchModal";
import { MatchCard } from "@/components/matches/MatchCard";
import { MatchFormModal } from "@/components/matches/MatchFormModal";
import { MatchTable } from "@/components/matches/MatchTable";
import { SetWinnerModal } from "@/components/matches/SetWinnerModal";
import type { Match } from "@/components/matches/types";
import { emptyForm, type MatchForm, type Winner } from "@/components/matches/types";
import { Skeleton } from "@/components/skeletons/skeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chips } from "@/components/ui/tabs";


type F =
  | "all"
  | "UPCOMING"
  | "LIVE"
  | "BET_CLOSED"
  | "COMPLETED"
  | "CANCELLED";

function MatchesSkeleton() {
  return (
    <div className="space-y-3" role="status" aria-busy="true">
      <span className="sr-only">Loading matches</span>
      {[0, 1, 2, 3].map((i) => (
        <Card key={i} className="flex items-center gap-4 p-4">
          <Skeleton className="size-12 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
          <Skeleton className="h-8 w-24 rounded-lg" />
        </Card>
      ))}
    </div>
  );
}

export default function AdminMatches() {
  const dispatch = useAppDispatch();

  const [filter, setFilter] = useState<F>("all");
  const [error, setError] = useState("");
  const [matches, setMatches] = useState<GetAllMatchesResponse["results"]>([]);

  const PAGE_SIZE = 10;

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [form, setForm] = useState<MatchForm | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [cancelFor, setCancelFor] = useState<
    GetAllMatchesResponse["results"][number] | null
  >(null);

  const [cancelStep, setCancelStep] = useState<"confirm" | "refund">("confirm");
  const [pendingCount, setPendingCount] = useState(0);

  const [resultFor, setResultFor] = useState<
    GetAllMatchesResponse["results"][number] | null
  >(null);

  const [winner, setWinner] = useState<Winner>("option_a");

  const {
    loading: getAllMatchesLoading,
    successData: getAllMatchesSuccessData,
    error: getAllMatchesError,
    errorInfo: getAllMatchesErrorInfo,
  } = useAppSelector((state) => state.getAllMatchesReducer);

  const {
    loading: createMatchLoading,
    successData: createMatchSuccessData,
    error: createMatchError,
    errorInfo: createMatchErrorInfo,
  } = useAppSelector((state) => state.createMatchReducer);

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

  const {
    loading: teamsLoading,
    successData: teamsData,
    error: teamsError,
    errorInfo: teamsErrorInfo,
  } = useAppSelector((state) => state.getAllTeamsReducer);

  const teams: TeamData[] = teamsData?.results || [];

  const matchesEndpoint = useMemo(() => {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(PAGE_SIZE),
    });

    if (filter !== "all") {
      params.set("status", filter);
    }

    return `${MATCHES}?${params.toString()}`;
  }, [page, filter]);

  useEffect(() => {
    dispatch(
      getAllTeamsAction({
        endPoint: `${TEAMS}?page=1&page_size=50`,
      })
    );

    return () => {
      dispatch(clearGetAllTeamsAction());
    };
  }, [dispatch]);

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

  // remember every team we've seen so selections survive a search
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

  const saving = createMatchLoading || editMatchLoading;

  const stats = useMemo(
    () => ({
      total,
      live: matches.filter((m) => m.status === "LIVE").length,
      upcoming: matches.filter((m) => m.status === "UPCOMING").length,
      completed: matches.filter((m) => m.status === "COMPLETED").length,
    }),
    [matches, total]
  );

  const refetch = () =>
    dispatch(
      getAllMatchesAction({
        endPoint: matchesEndpoint,
      })
    );

  const showStats =
    filter === "all" && !getAllMatchesLoading && !error && matches.length > 0;

  const up = (p: Partial<MatchForm>) =>
    setForm((current) =>
      current ? { ...current, ...p } : current
    );

  const openEdit = (m: GetAllMatchesResponse["results"][number]) => {
    setErrors({});

    const seed: Record<string, TeamData> = {};
    if (m.team_a_details) seed[String(m.team_a_details.id)] = m.team_a_details as TeamData;
    if (m.team_b_details) seed[String(m.team_b_details.id)] = m.team_b_details as TeamData;
    setKnownTeams((prev) => ({ ...prev, ...seed }));

    setForm({
      id: m.id,
      title: m.title,
      teamAId: String(m.team_a_details?.id ?? ""),
      teamBId: String(m.team_b_details?.id ?? ""),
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

    const teamA = knownTeams[form.teamAId];
    const teamB = knownTeams[form.teamBId];

    const payload = {
      title: form.title.trim() ||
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

    if (form.id) {
      dispatch(
        editMatchAction({
          endPoint: `${MATCHES}${form.id}/`,
          ...payload,
        })
      );
    } else {
      dispatch(createMatchAction(payload));
    }
  };

  const submitWinner = () => {
    if (!resultFor) return;

    dispatch(
      editMatchAction({
        endPoint: `${MATCHES}${resultFor.id}/`,
        winner,
      })
    );
  };

  const closeCancelModal = () => {
    if (cancelMatchLoading || refundMatchBetsLoading) return;

    setCancelFor(null);
    setCancelStep("confirm");
    setPendingCount(0);
  };

  const submitCancel = () => {
    if (!cancelFor) return;

    dispatch(
      cancelMatchAction({
        endPoint: `${MATCHES}${cancelFor.id}/cancel/`,
      })
    );
  };

  const handleSetWinner = (match: Match) => {
    setWinner("option_a");
    setResultFor(match);
  };

  const handleCancel = (match: Match) => {
    dispatch(clearCancelMatchAction());
    dispatch(clearRefundMatchBetsAction());

    setCancelFor(match);
    setCancelStep("confirm");
    setPendingCount(0);
  };

  const submitRefund = () => {
    if (!cancelFor) return;

    dispatch(
      refundMatchBetsAction({
        endPoint: `${MATCHES}${cancelFor.id}/refund-bets/`,
      })
    );
  };


  useEffect(() => {
    if (createMatchSuccessData) {
      toast.success("Match created successfully.");
      setForm(null);

      dispatch(clearCreateMatchAction());
      dispatch(
        getAllMatchesAction({
          endPoint: matchesEndpoint,
        })
      );
    }
  }, [createMatchSuccessData, dispatch, matchesEndpoint]);

  useEffect(() => {
    if (!editMatchSuccessData) return;

    if (resultFor) {
      toast.success("Winner assigned successfully.");
    } else {
      toast.success("Match updated successfully.");
    }

    setForm(null);
    setResultFor(null);

    dispatch(clearEditMatchAction());

    dispatch(
      getAllMatchesAction({
        endPoint: matchesEndpoint,
      })
    );
  }, [editMatchSuccessData, resultFor, dispatch, matchesEndpoint]);

  // Cancellation success
  useEffect(() => {
    if (!cancelMatchSuccessData) return;

    toast.success("Match cancelled successfully.");

    setCancelFor(null);
    setCancelStep("confirm");
    setPendingCount(0);

    dispatch(clearCancelMatchAction());

    dispatch(
      getAllMatchesAction({
        endPoint: matchesEndpoint,
      })
    );
  }, [cancelMatchSuccessData, dispatch, matchesEndpoint]);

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

    dispatch(
      getAllMatchesAction({
        endPoint: matchesEndpoint,
      })
    );
  }, [refundMatchBetsSuccessData, dispatch, matchesEndpoint]);

  // Refund error
  useEffect(() => {
    if (!refundMatchBetsError) return;

    toast.error(
      refundMatchBetsErrorInfo || "Unable to refund bets."
    );

    dispatch(clearRefundMatchBetsAction());
  }, [refundMatchBetsError, refundMatchBetsErrorInfo, dispatch]);

  useEffect(() => {
    if (createMatchError) {
      toast.error(
        createMatchErrorInfo || "Unable to create match."
      );
    }
  }, [createMatchError, createMatchErrorInfo]);

  useEffect(() => {
    if (editMatchError) {
      toast.error(
        editMatchErrorInfo || "Unable to update match."
      );
    }
  }, [editMatchError, editMatchErrorInfo]);

  // Fetch matches whenever the filter changes
  useEffect(() => {
    setError("");

    dispatch(
      getAllMatchesAction({
        endPoint: matchesEndpoint,
      })
    );

    return () => {
      dispatch(clearGetAllMatchesAction());
    };
  }, [dispatch, matchesEndpoint]);

  // Handle successful response
  useEffect(() => {
    if (getAllMatchesSuccessData) {
      setMatches(getAllMatchesSuccessData.results || []);
      setTotal(getAllMatchesSuccessData.count || 0);
    }
  }, [getAllMatchesSuccessData]);

  // Handle API errors
  useEffect(() => {
    if (getAllMatchesError) {
      setError(
        getAllMatchesErrorInfo ||
        "Unable to fetch matches. Please try again."
      );
    }
  }, [getAllMatchesError, getAllMatchesErrorInfo]);


  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Matches"
        subtitle="Create, manage and settle matches."
        action={
          <Button
            className="transition-transform active:scale-95"
            onClick={() => {
              setErrors({});
              if (teams.length === 0 && !teamsLoading) loadTeams();
              setForm({ ...emptyForm });
            }}
          >
            <Plus className="h-5 w-5" />
            Create match
          </Button>
        }
      />

      {showStats && (
        <motion.div
          variants={listVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 gap-3 lg:grid-cols-4"
        >
          <StatTile label="Total" value={stats.total} icon={LayoutList} tone="bg-info/10 text-info" />
          <StatTile label="Live" value={stats.live} icon={Radio} tone="bg-danger/10 text-danger" />
          <StatTile label="Upcoming" value={stats.upcoming} icon={CalendarClock} tone="bg-warning/10 text-warning" />
          <StatTile label="Completed" value={stats.completed} icon={CheckCircle2} tone="bg-primary/10 text-primary" />
        </motion.div>
      )}

      <Chips<F>
        value={filter}
        onChange={(value) => {
          setFilter(value);
          setPage(1);
        }}
        items={[
          { value: "all", label: "All" },
          { value: "UPCOMING", label: "Upcoming" },
          { value: "LIVE", label: "Live" },
          { value: "BET_CLOSED", label: "Bet closed" },
          { value: "COMPLETED", label: "Completed" },
          { value: "CANCELLED", label: "Cancelled" },
        ]}
      />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={getAllMatchesLoading ? "loading" : error ? "error" : filter}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          {getAllMatchesLoading ? (
            <MatchesSkeleton />
          ) : error ? (
            <Card>
              <ErrorState
                title="Unable to load matches"
                description={error}
                onRetry={() => {
                  setError("");
                  refetch();
                }}
              />
            </Card>
          ) : matches.length === 0 ? (
            <Card>
              <EmptyState
                icon={<CircleDot className="h-7 w-7" />}
                title={filter === "all" ? "No matches yet" : "No matches found"}
                hint={
                  filter === "all"
                    ? "Create your first match to get started."
                    : "There are no matches available for this filter."
                }
                action={
                  filter === "all" ? (
                    <Button
                      onClick={() => {
                        setErrors({});
                        setForm({ ...emptyForm });
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      Create match
                    </Button>
                  ) : undefined
                }
              />
            </Card>
          ) : (
            <>
              <MatchTable
                matches={matches}
                onEdit={openEdit}
                onSetWinner={handleSetWinner}
                onCancel={handleCancel}
              />
              <MatchCard
                matches={matches}
                onEdit={openEdit}
                onSetWinner={handleSetWinner}
                onCancel={handleCancel}
              />
              <Pagination
                page={page}
                total={total}
                pageSize={PAGE_SIZE}
                itemLabel="matches"
                onPageChange={setPage}
              />
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Create & Edit Modal */}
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
