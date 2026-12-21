"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CircleDot, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Skeleton } from "@/components/skeletons/skeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs } from "@/components/ui/tabs";
import { MatchCard } from "@/components/user/match-card";
import { PageHeader } from "@/components/user/page-header";

import { MATCHES } from "@/constants";
import { cn } from "@/lib/utils";
import { clearGetAllMatchesAction, getAllMatchesAction } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { GetAllMatchesResponse } from "@/types/matches/responses";

type Tab = "LIVE" | "UPCOMING";
type MatchList = GetAllMatchesResponse["results"];

const toMessage = (info: unknown, fallback: string) =>
  typeof info === "string" && info ? info : fallback;

function MatchCardSkeleton() {
  return (
    <Card className="space-y-4 p-4">
      <div className="flex justify-between">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-3 pt-2">
        {[0, 1].map((i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <Skeleton className="size-14 rounded-2xl" />
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-7 w-16 rounded-xl" />
          </div>
        ))}
      </div>

      <Skeleton className="h-10 w-full rounded-xl" />
      <Skeleton className="h-11 w-full rounded-xl" />
    </Card>
  );
}

export default function Matches() {
  const dispatch = useAppDispatch();

  const [tab, setTab] = useState<Tab>("LIVE");
  const [matches, setMatches] = useState<MatchList | null>(null);
  const [error, setError] = useState("");

  const {
    loading,
    successData,
    error: requestError,
    errorInfo,
  } = useAppSelector((state) => state.getAllMatchesReducer);

  const fetchMatches = useCallback(() => {
    setError("");
    dispatch(getAllMatchesAction({ endPoint: `${MATCHES}?status=${tab}` }));
  }, [dispatch, tab]);

  // new tab: drop the old list so it never shows under the wrong tab
  useEffect(() => {
    setMatches(null);
    fetchMatches();

    return () => {
      dispatch(clearGetAllMatchesAction());
    };
  }, [dispatch, fetchMatches]);

  useEffect(() => {
    if (!successData) return;

    setMatches(successData.results || []);
    setError("");
    dispatch(clearGetAllMatchesAction());
  }, [successData, dispatch]);

  useEffect(() => {
    if (!requestError) return;

    setError(toMessage(errorInfo, "Unable to fetch matches. Please try again."));
    dispatch(clearGetAllMatchesAction());
  }, [requestError, errorInfo, dispatch]);

  const initialLoad = matches === null && !error;
  const refreshing = loading && matches !== null;

  return (
    <>
      <PageHeader back={false} />

      <div className="space-y-4 px-4 pt-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold">Matches</h1>
            <p className="text-sm text-muted">Predict the toss before the match starts.</p>
          </div>

          <button
            type="button"
            aria-label="Refresh matches"
            onClick={fetchMatches}
            disabled={loading}
            className="rounded-full border border-border bg-elevated p-2 text-muted transition-all hover:text-foreground active:scale-90 disabled:opacity-50"
          >
            <RefreshCw className={cn("h-4 w-4", (loading || refreshing) && "animate-spin")} />
          </button>
        </div>

        <Tabs
          id="home"
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "LIVE", label: "Live" },
            { value: "UPCOMING", label: "Upcoming" },
          ]}
        />

        {/* a refresh failed but we still have a list to show */}
        {error && matches !== null && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs"
          >
            <span className="text-danger">{error}</span>
            <button type="button" onClick={fetchMatches} className="font-semibold text-primary">
              Retry
            </button>
          </div>
        )}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${tab}-${initialLoad ? "loading" : matches === null ? "error" : "ready"}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {initialLoad ? (
              <div className="space-y-4" role="status" aria-busy="true">
                <span className="sr-only">Loading matches</span>
                {[0, 1, 2].map((i) => (
                  <MatchCardSkeleton key={i} />
                ))}
              </div>
            ) : matches === null ? (
              <ErrorState
                title="Unable to load matches"
                description={error}
                onRetry={fetchMatches}
                retrying={loading}
              />
            ) : matches.length === 0 ? (
              <EmptyState
                icon={<CircleDot className="h-7 w-7" />}
                title={tab === "LIVE" ? "No live matches right now" : "No upcoming matches"}
                hint="New matches are added regularly. Check back soon."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setTab(tab === "LIVE" ? "UPCOMING" : "LIVE")}
                  >
                    {tab === "LIVE" ? "See upcoming matches" : "See live matches"}
                  </Button>
                }
              />
            ) : (
              <div className="space-y-4">
                {matches.map((m, i) => (
                  <MatchCard key={m.id} match={m} index={i} />
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <p className="pt-2 text-center text-xs text-muted">18+ · Play responsibly</p>
      </div>
    </>
  );
}