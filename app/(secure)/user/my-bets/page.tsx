"use client";

import { motion } from "framer-motion";
import { Ticket } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { clearMyBetsAction, myBetsAction } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { MyBetsResponse } from "@/types/matches/responses";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Pagination } from "@/components/common/pagination";
import { Skeleton } from "@/components/skeletons/skeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chips } from "@/components/ui/tabs";
import { MyBetsList } from "@/components/user/my-bets-list";
import { PageHeader } from "@/components/user/page-header";
import { cn } from "@/lib/utils";

type BetTab = "all" | "pending" | "won" | "lost" | "cancelled" | "refunded";

const PAGE_SIZE = 10;
const TABS: BetTab[] = ["all", "pending", "won", "lost", "cancelled", "refunded"];

const toMessage = (info: unknown, fallback: string) =>
  typeof info === "string" && info ? info : fallback;

function BetsSkeleton() {
  return (
    <div className="space-y-3" role="status" aria-busy="true">
      <span className="sr-only">Loading bets</span>
      {[0, 1, 2].map((i) => (
        <Card key={i} className="overflow-hidden p-0">
          <div className="flex">
            <span className="w-1 shrink-0 bg-border" />
            <div className="flex-1 space-y-3 p-4">
              <div className="flex justify-between gap-3">
                <div className="space-y-2">
                  <Skeleton className="h-5 w-28" />
                  <Skeleton className="h-3 w-44" />
                </div>
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-9 w-full rounded-lg" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

export default function MyBets() {
  const dispatch = useAppDispatch();

  const [tab, setTab] = useState<BetTab>("all");
  const [page, setPage] = useState(1);
  const [bets, setBets] = useState<MyBetsResponse["results"]>([]);
  const [total, setTotal] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  const {
    loading,
    successData,
    error: requestError,
    errorInfo,
  } = useAppSelector((state) => state.myBetsReducer);

  const fetchBets = useCallback(() => {
    setError("");

    const params = new URLSearchParams({
      page: String(page),
      page_size: String(PAGE_SIZE),
    });
    if (tab !== "all") params.set("status", tab);

    dispatch(myBetsAction({ endPoint: `/api/matches/my-bets/?${params.toString()}` }));
  }, [dispatch, page, tab]);

  useEffect(() => {
    fetchBets();
    return () => {
      dispatch(clearMyBetsAction());
    };
  }, [dispatch, fetchBets]);

  useEffect(() => {
    if (!successData) return;

    setBets(successData.results || []);
    setTotal(successData.count || 0);
    setLoaded(true);
    setError("");
    dispatch(clearMyBetsAction());
  }, [successData, dispatch]);

  useEffect(() => {
    if (!requestError) return;

    setError(toMessage(errorInfo, "Unable to fetch bets. Please try again."));
    dispatch(clearMyBetsAction());
  }, [requestError, errorInfo, dispatch]);

  const handleTabChange = (value: BetTab) => {
    if (value === tab) return;
    setTab(value);
    setPage(1);
    // never show one tab's bets under another
    setBets([]);
    setTotal(0);
    setLoaded(false);
  };

  const handlePage = (p: number) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const showSkeleton = !loaded && !error;
  const refreshing = loaded && loading;

  return (
    <>
      <PageHeader title="My bets" back={false} />

      <div className="space-y-4 px-4 pt-4">
        <div className="flex items-end justify-between gap-3">
          <p className="text-sm text-muted">Track every prediction you've made.</p>
          {loaded && total > 0 && (
            <motion.span
              key={total}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold tabular-nums text-primary"
            >
              {total} {total === 1 ? "bet" : "bets"}
            </motion.span>
          )}
        </div>

        <Chips<BetTab>
          value={tab}
          onChange={handleTabChange}
          items={TABS.map((k) => ({
            value: k,
            label: `${k[0].toUpperCase()}${k.slice(1)}`,
          }))}
        />

        {/* refresh failed but a list is still on screen */}
        {error && loaded && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs"
          >
            <span className="text-danger">{error}</span>
            <button type="button" onClick={fetchBets} className="font-semibold text-primary">
              Retry
            </button>
          </div>
        )}

        {showSkeleton ? (
          <BetsSkeleton />
        ) : error && !loaded ? (
          <ErrorState
            title="Unable to load your bets"
            description={error}
            onRetry={fetchBets}
            retrying={loading}
          />
        ) : bets.length === 0 ? (
          <EmptyState
            icon={<Ticket className="h-7 w-7" />}
            title={tab === "all" ? "No bets yet" : `No ${tab} bets`}
            hint={
              tab === "all"
                ? "Pick a match and predict the toss to get started."
                : "Try another status to see your other bets."
            }
            action={
              tab === "all" ? (
                <Link href="/user/matches">
                  <Button>Browse matches</Button>
                </Link>
              ) : (
                <Button variant="outline" onClick={() => handleTabChange("all")}>
                  View all bets
                </Button>
              )
            }
          />
        ) : (
          <div className={cn("transition-opacity duration-200", refreshing && "opacity-60")}>
            <MyBetsList key={`${tab}-${page}`} bets={bets} />
          </div>
        )}

        {loaded && total > 0 && (
          <Pagination
            page={page}
            total={total}
            pageSize={PAGE_SIZE}
            itemLabel="bets"
            onPageChange={handlePage}
          />
        )}
      </div>
    </>
  );
}