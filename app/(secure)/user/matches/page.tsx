"use client";
import { CircleDot } from "lucide-react";
import { useEffect, useState } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Skeleton } from "@/components/skeletons/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { MatchCard } from "@/components/user/match-card";
import { PageHeader } from "@/components/user/page-header";

import { MATCHES } from "@/constants";
import { clearGetAllMatchesAction, getAllMatchesAction } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { GetAllMatchesResponse } from "@/types/matches/responses";

export default function Matches() {
  const dispatch = useAppDispatch()

  const [tab, setTab] = useState<"LIVE" | "UPCOMING">("LIVE");

  const [error, setError] = useState('');
  const [matches, setMatches] = useState<GetAllMatchesResponse['results']>()

  const {
    loading: getAllMatchesLoading,
    successData: getAllMatchesSuccessData,
    error: getAllMatchesError,
    errorInfo: getAllMatchesErrorInfo,
  } = useAppSelector((state) => state.getAllMatchesReducer);

  // handle success data
  useEffect(() => {
    if (getAllMatchesSuccessData) {
      const matchData = getAllMatchesSuccessData.results || [];
      setMatches(matchData)
      dispatch(clearGetAllMatchesAction())
    }
  }, [getAllMatchesSuccessData, dispatch])

  // handle errors
  useEffect(() => {
    if (getAllMatchesError) {
      if (getAllMatchesErrorInfo) {
        setError(getAllMatchesErrorInfo)
      } else {
        setError("Unable to fetch matches. Please try again.")
      }
    }
  }, [getAllMatchesError, getAllMatchesErrorInfo])

  useEffect(() => {
    dispatch(
      getAllMatchesAction({
        endPoint: `${MATCHES}?status=${tab}`
      })
    )
  }, [dispatch, tab])

  return (
    <>
      <PageHeader back={false} />

      <div className="space-y-4 px-4 pt-5">
        <div>
          <h1 className="text-xl font-semibold">Matches</h1>
          <p className="text-sm text-muted">Predict the toss before the match starts.</p>
        </div>

        <Tabs
          id="home"
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "LIVE", label: "Live" },
            { value: "UPCOMING", label: "Upcoming" }
          ]}
        />

        {getAllMatchesLoading && !matches ? (
          <div className="space-y-4" role="status" aria-label="Loading matches">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-3 rounded-2xl border border-border p-4">
                <div className="flex justify-between">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
                <div className="flex items-center justify-around py-5">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-4 w-6" />
                  <Skeleton className="h-5 w-20" />
                </div>
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
        ) : error ? (
          <ErrorState
            title="Unable to load matches"
            description={error}
            onRetry={() => {
              setError("");
              dispatch(
                getAllMatchesAction({
                  endPoint: `${MATCHES}?status=${tab}`,
                })
              );
            }}
          />
        ) : matches?.length === 0 ? (
          <EmptyState
            icon={<CircleDot className="h-7 w-7" />}
            title={
              tab === "LIVE"
                ? "No live matches right now"
                : "No upcoming matches"
            }
            hint="New matches are added regularly. Check back soon."
          />
        ) : (
          <div className="space-y-4">
            {matches?.map((m, i) => (
              <MatchCard
                key={m.id}
                match={m}
                index={i}
              />
            ))}
          </div>
        )}

        <p className="pt-2 text-center text-xs text-muted">18+ · Play responsibly</p>
      </div>
    </>
  );
}
