"use client";

import { motion } from "framer-motion";
import { Ticket } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { formatDateTime, inr } from "@/lib/utils";
import { clearMyBetsAction, myBetsAction } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { MyBetsResponse } from "@/types/matches/responses";

import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/skeletons/skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chips } from "@/components/ui/tabs";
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
        {myBetsLoading ? (
          <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)}</div>
        ) : betsList?.length === 0 ? (
          <EmptyState icon={<Ticket className="h-7 w-7" />} title="No bets here yet" hint="Pick a match and predict the toss to get started." action={<Link href="/"><Button>Browse matches</Button></Link>} />
        ) : (
          <div className="space-y-3">
            {betsList?.map((b, i) => {
              const chosenTeam =
                b.chosen_option === "option_a"
                  ? b.match.option_a
                  : b.chosen_option === "option_b"
                    ? b.match.option_b
                    : "Unknown";
              return (
                <motion.div key={b.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <Card className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold">{b.match.team_a_code} vs {b.match.team_b_code}</p>
                        <p className="text-xs text-muted">{b.match.league_name} · {formatDateTime(b.match.start_time)}</p>
                      </div>
                      <StatusBadge status={b.status} />
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-elevated p-3 text-sm">
                      {/* <div><p className="text-xs text-muted">Pick</p><p className="font-medium">{optionLabel(m, b.pick)}</p></div> */}
                      <div><p className="text-xs text-muted">Pick</p><p className="font-medium">{chosenTeam}</p></div>
                      <div><p className="text-xs text-muted">Stake</p><p className="font-medium tabular-nums">{inr(Number(b.stake), false)}</p></div>
                      <div><p className="text-xs text-muted">Odds</p><p className="font-medium tabular-nums">{Number(b.odds).toFixed(2)}x</p></div>
                    </div>
                    <p className="mt-3 text-sm">
                      {b.status === "pending" && <span className="text-muted">Potential <b className="tabular-nums text-accent">{inr(Number(b.potential_payout))}</b></span>}
                      {b.status === "won" && <span className="font-semibold text-primary">Won {inr(Number(b.potential_payout))}</span>}
                      {b.status === "lost" && <span className="font-semibold text-danger/80">Lost {inr(Number(b.stake))}</span>}
                      {b.status === "refunded" && <span className="text-info">Refunded {inr(Number(b.stake))}</span>}
                    </p>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
