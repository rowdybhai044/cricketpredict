"use client";

import { Ticket } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { clearMyBetsAction, myBetsAction } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { MyBetsResponse } from "@/types/matches/responses";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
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

export default function MyBets() {
  const dispatch = useAppDispatch()
  const [error, setError] = useState('');
  const [bets, setBets] = useState<MyBetsResponse['bets']>()
  const [tab, setTab] = useState<BetTab>("all");

  const {
    loading: myBetsLoading,
    successData: myBetsSuccessData,
    error: myBetsError,
    errorInfo: myBetsErrorInfo,
  } = useAppSelector((state) => state.myBetsReducer);

  // handle success data
  useEffect(() => {
    if (myBetsSuccessData) {
      const betData = myBetsSuccessData.bets || [];
      setBets(betData)
      dispatch(clearMyBetsAction())
    }
  }, [myBetsSuccessData, dispatch])

  // handle errors
  useEffect(() => {
    if (myBetsError) {
      if (myBetsErrorInfo) {
        setError(myBetsErrorInfo)
      } else {
        setError("Unable to fetch matches. Please try again.")
      }
    }
  }, [myBetsError, myBetsErrorInfo])

  useEffect(() => {
    dispatch(myBetsAction({}))
  }, [dispatch])

  const count = (k: BetTab) =>
    k === "all"
      ? bets?.length
      : bets?.filter((b) => b.status === k).length;

  const betsList = bets?.filter(
    (b) => tab === "all" || b.status === tab
  );

  return (
    <>
      <PageHeader title="My bets" back={false} />
      <div className="space-y-4 px-4 pt-4">
        <Chips
          value={tab}
          onChange={setTab}
          items={(
            ["all", "pending", "won", "lost", "cancelled", "refunded"] as const
          ).map((k) => ({
            value: k,
            label: `${k[0].toUpperCase()}${k.slice(1)} (${count(k)})`,
          }))}
        />
        {myBetsLoading && !bets ? (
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
              dispatch(myBetsAction({}));
            }}
          />
        ) : betsList?.length === 0 ? (
          <EmptyState
            icon={<Ticket className="h-7 w-7" />}
            title={
              bets?.length === 0
                ? "No bets yet"
                : "No bets in this category"
            }
            hint={
              bets?.length === 0
                ? "Pick a match and predict the toss to get started."
                : "Try selecting another status to see your bets."
            }
            action={
              bets?.length === 0 ? (
                <Link href="/user/matches">
                  <Button>Browse matches</Button>
                </Link>
              ) : undefined
            }
          />
        ) : (
          betsList && <MyBetsList bets={betsList} />
        )}
      </div>
    </>
  );
}
