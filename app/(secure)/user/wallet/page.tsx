"use client";

import { ArrowDownToLine, ArrowUpFromLine, Receipt } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { inr } from "@/lib/utils";
import {
  clearTransactionsAction,
  transactionsAction
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { TransactionsResponse } from "@/types/matches/responses";

import { ErrorState } from "@/components/common/error-state";
import { EmptyState } from "@/components/common/empty-state";
import { Skeleton } from "@/components/skeletons/skeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/user/page-header";
import { TxnRow } from "@/components/user/txn-row";

export default function Wallet() {
  const dispatch = useAppDispatch()
  const wallet = Number(localStorage.getItem("wallet"));
  const [error, setError] = useState('');
  const [transactions, setTransactions] = useState<TransactionsResponse['results']['transactions']>()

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
      setTransactions(data)
      setError("");
      dispatch(clearTransactionsAction())
    }
  }, [transactionsSuccessData, dispatch])

  // handle errors
  useEffect(() => {
    if (transactionsError) {
      if (transactionsErrorInfo) {
        setError(transactionsErrorInfo)
      } else {
        setError("Unable to fetch matches. Please try again.")
      }
    }
  }, [transactionsError, transactionsErrorInfo])

  useEffect(() => {
    dispatch(transactionsAction({}))
  }, [dispatch])

  return (
    <>
      <PageHeader title="Wallet" back={false} showWallet={false} />
      <div className="space-y-6 px-4 pt-6">
        <Card className="px-4 py-8 text-center">
          <p className="text-sm text-muted">Available balance</p>
          <p className="mt-2 text-[40px] font-bold leading-[48px] tabular-nums text-accent">{inr(wallet)}</p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link href="/user/wallet/deposit">
              <Button className="w-full">
                <ArrowDownToLine className="h-5 w-5" />Deposit
              </Button>
            </Link>
            <Link href="/user/wallet/withdraw">
              <Button variant="outline" className="w-full">
                <ArrowUpFromLine className="h-5 w-5" />Withdraw
              </Button>
            </Link>
          </div>
        </Card>

        <section>
          <div className="mb-1 flex items-center justify-between">
            <h2 className="text-[17px] font-semibold">Recent transactions</h2>

            {(transactions?.length ?? 0) > 5 && (
              <Link
                href="/user/wallet/transactions"
                className="text-sm font-medium text-primary"
              >
                View all
              </Link>
            )}
          </div>

          {transactionsLoading ? (
            <Card className="space-y-4 px-4 py-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton variant="circle" className="h-10 w-10 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton variant="text" className="h-4 w-32" />
                    <Skeleton variant="text" className="h-3 w-24" />
                  </div>
                  <Skeleton variant="text" className="h-4 w-16" />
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
          ) : transactions?.length === 0 ? (
            <EmptyState
              icon={<Receipt className="h-7 w-7" />}
              title="No transactions yet"
              hint="Deposits, withdrawals and bet results will appear here."
            />
          ) : transactions ? (
            <Card className="divide-y divide-border px-4">
              {transactions.slice(0, 5).map((t) => (
                <TxnRow key={t.id} t={t} />
              ))}
            </Card>
          ) : null}
        </section>
      </div>
    </>
  );
}
