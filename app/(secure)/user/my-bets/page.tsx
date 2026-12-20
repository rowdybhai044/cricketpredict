
"use client";

import { Ticket } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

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

type BetTab =
  | "all"
  | "pending"
  | "won"
  | "lost"
  | "cancelled"
  | "refunded";

const PAGE_SIZE = 10;

export default function MyBets() {
  const dispatch = useAppDispatch();

  const [error, setError] = useState("");
  const [bets, setBets] = useState<MyBetsResponse["results"]>([]);
  const [total, setTotal] = useState(0);
  const [tab, setTab] = useState<BetTab>("all");
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const {
    loading: myBetsLoading,
    successData: myBetsSuccessData,
    error: myBetsError,
    errorInfo: myBetsErrorInfo,
  } = useAppSelector((state) => state.myBetsReducer);

  // Fetch bets
  useEffect(() => {
    setError("");

    const params = new URLSearchParams({
      page: String(page),
      page_size: String(PAGE_SIZE),
    });

    if (tab !== "all") {
      params.set("status", tab);
    }

    dispatch(
      myBetsAction({
        endPoint: `/api/matches/my-bets/?${params.toString()}`,
      })
    );

    return () => {
      dispatch(clearMyBetsAction());
    };
  }, [dispatch, page, tab]);

  // Handle success
  useEffect(() => {
    if (!myBetsSuccessData) return;

    setBets(myBetsSuccessData.results || []);
    setTotal(myBetsSuccessData.count || 0);
    setError("");

    dispatch(clearMyBetsAction());
  }, [myBetsSuccessData, dispatch]);

  // Handle error
  useEffect(() => {
    if (!myBetsError) return;

    setError(
      myBetsErrorInfo || "Unable to fetch bets. Please try again."
    );

    dispatch(clearMyBetsAction());
  }, [myBetsError, myBetsErrorInfo, dispatch]);

  const handleTabChange = (value: BetTab) => {
    setTab(value);
    setPage(1);
  };

  return (
    <>
      <PageHeader title="My bets" back={false} />

      <div className="space-y-4 px-4 pt-4">
        <Chips
          value={tab}
          onChange={handleTabChange}
          items={(
            ["all", "pending", "won", "lost", "cancelled", "refunded"] as const
          ).map((k) => ({
            value: k,
            label: `${k[0].toUpperCase()}${k.slice(1)}`,
          }))}
        />

        {myBetsLoading ? (
          <div className="space-y-3" role="status" aria-label="Loading bets">
            {[0, 1, 2].map((i) => (
              <Card key={i} className="space-y-4 p-4">
                <div className="flex justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-3 w-40" />
                  </div>
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>

                <Skeleton className="h-20 w-full rounded-xl" />
                <Skeleton className="h-4 w-28" />
              </Card>
            ))}
          </div>
        ) : error ? (
          <ErrorState
            title="Unable to load your bets"
            description={error}
            onRetry={() => {
              setError("");
              dispatch(
                myBetsAction({
                  endPoint: `/api/matches/my-bets/?page=${page}&page_size=${PAGE_SIZE}${tab !== "all" ? `&status=${tab}` : ""
                    }`,
                })
              );
            }}
          />
        ) : bets.length === 0 ? (
          <EmptyState
            icon={<Ticket className="h-7 w-7" />}
            title={total === 0 ? "No bets yet" : "No bets in this category"}
            hint={
              total === 0
                ? "Pick a match and predict the toss to get started."
                : "Try selecting another status to see your bets."
            }
            action={
              total === 0 ? (
                <Link href="/user/matches">
                  <Button>Browse matches</Button>
                </Link>
              ) : undefined
            }
          />
        ) : (
          <MyBetsList bets={bets} />
        )}

        {!myBetsLoading && !error && totalPages > 0 && (
          <Pagination
            page={page}
            total={total}
            pageSize={PAGE_SIZE}
            itemLabel="bets"
            onPageChange={setPage}
          />
        )}
      </div>
    </>
  );
}
