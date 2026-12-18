"use client";

import { Receipt } from "lucide-react";
import { useEffect, useState } from "react";

import { clearTransactionsAction, transactionsAction } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { TransactionsResponse } from "@/types/matches/responses";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Skeleton } from "@/components/skeletons/skeleton";
import { Card } from "@/components/ui/card";
import { Chips } from "@/components/ui/tabs";
import { PageHeader } from "@/components/user/page-header";
import { TxnRow } from "@/components/user/txn-row";

type F = "all" | "deposit" | "withdrawal" | "bets" | "adjustment";

const betTypes = [
  "bet_placed",
  "bet_won",
  "bet_lost",
  "bet_refund",
];

export default function Transactions() {
  const dispatch = useAppDispatch()
  const [error, setError] = useState('');
  const [transactions, setTransactions] = useState<TransactionsResponse['results']['transactions']>()
  const [f, setF] = useState<F>("all");

  const {
    loading: transactionsLoading,
    successData: transactionsSuccessData,
    error: transactionsError,
    errorInfo: transactionsErrorInfo,
  } = useAppSelector((state) => state.transactionsReducer);

  // handle success data
  useEffect(() => {
    if (transactionsSuccessData) {
      const data = transactionsSuccessData?.results?.transactions || [];
      setTransactions(data);
      setError("");
      dispatch(clearTransactionsAction());
    }
  }, [transactionsSuccessData, dispatch]);

  // handle errors
  useEffect(() => {
    if (transactionsError) {
      if (transactionsErrorInfo) {
        setError(transactionsErrorInfo)
      } else {
        setError("Unable to fetch transactions. Please try again.")
      }
    }
  }, [transactionsError, transactionsErrorInfo])

  useEffect(() => {
    dispatch(transactionsAction({}))
  }, [dispatch])

  const list = transactions?.filter((t) => {
    if (f === "all") return true;

    if (f === "bets") {
      return betTypes.includes(t.type);
    }

    if (f === "withdrawal") {
      return t.type === "withdrawal" || t.type === "withdrawal_refund";
    }

    return t.type === f;
  });

  return (
    <>
      <PageHeader title="Transactions" />
      <div className="space-y-4 px-4 pt-4">
        <Chips<F>
          value={f}
          onChange={setF}
          items={[
            { value: "all", label: "All" },
            { value: "deposit", label: "Deposits" },
            { value: "withdrawal", label: "Withdrawals" },
            { value: "bets", label: "Bets" },
            { value: "adjustment", label: "Adjustments" },
          ]}
        />
        {transactionsLoading ? (
          <Card className="space-y-4 px-4 py-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton variant="circle" className="h-10 w-10 shrink-0" />

                <div className="flex-1 space-y-2">
                  <Skeleton variant="text" className="h-4 w-32" />
                  <Skeleton variant="text" className="h-3 w-24" />
                </div>

                <div className="space-y-2">
                  <Skeleton variant="text" className="h-4 w-16" />
                  <Skeleton variant="text" className="h-3 w-12" />
                </div>
              </div>
            ))}
          </Card>
        ) : error ? (
          <ErrorState
            description={error}
            onRetry={() => {
              setError("");
              dispatch(clearTransactionsAction());
              dispatch(transactionsAction({}));
            }}
          />
        ) : list?.length === 0 ? (
          <EmptyState
            icon={<Receipt className="h-7 w-7" />}
            title="No transactions"
            hint="Nothing matches this filter yet."
          />
        ) : transactions ? (
          <Card className="divide-y divide-border px-4">
            {list?.map((t) => (
              <TxnRow key={t.id} t={t} />
            ))}
          </Card>
        ) : null}
      </div>
    </>
  );
}
