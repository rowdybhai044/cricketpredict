"use client";

import { motion } from "framer-motion";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Clock,
  Receipt,
  Wallet as WalletIcon,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { TRANSACTIONS } from "@/constants";
import { clearTransactionsAction, transactionsAction } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { TransactionsResponse } from "@/types/matches/responses";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Skeleton } from "@/components/skeletons/skeleton";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/user/page-header";
import { TxnRow } from "@/components/user/txn-row";

type Txns = TransactionsResponse["results"];

const RECENT = 5;
const EASE = [0.22, 1, 0.36, 1] as const;

const toMessage = (info: unknown, fallback: string) =>
  typeof info === "string" && info ? info : fallback;

function TxnSkeleton() {
  return (
    <Card className="space-y-4 px-4 py-5" role="status" aria-busy="true">
      <span className="sr-only">Loading transactions</span>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-10 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" className="h-4 w-32" />
            <Skeleton variant="text" className="h-3 w-24" />
          </div>
          <div className="space-y-2">
            <Skeleton variant="text" className="ml-auto h-4 w-16" />
            <Skeleton className="ml-auto h-4 w-12 rounded-full" />
          </div>
        </div>
      ))}
    </Card>
  );
}

export default function Wallet() {
  const dispatch = useAppDispatch();

  const [balance, setBalance] = useState<number | null>(null);
  const [transactions, setTransactions] = useState<Txns | null>(null);
  const [count, setCount] = useState(0);
  const [error, setError] = useState("");

  const {
    loading,
    successData,
    error: requestError,
    errorInfo,
  } = useAppSelector((state) => state.transactionsReducer);

  // localStorage only exists on the client; also follows deposits/withdrawals
  useEffect(() => {
    const read = () => setBalance(Number(localStorage.getItem("wallet")) || 0);
    read();
    window.addEventListener("walletUpdated", read);
    return () => window.removeEventListener("walletUpdated", read);
  }, []);

  const fetchTransactions = useCallback(() => {
    setError("");
    dispatch(
      transactionsAction({ endPoint: `${TRANSACTIONS}?page=1&page_size=${RECENT}` })
    );
  }, [dispatch]);

  useEffect(() => {
    fetchTransactions();
    return () => {
      dispatch(clearTransactionsAction());
    };
  }, [dispatch, fetchTransactions]);

  useEffect(() => {
    if (!successData) return;

    setTransactions(successData.results || []);
    setCount(successData.count || 0);
    setError("");
    dispatch(clearTransactionsAction());
  }, [successData, dispatch]);

  useEffect(() => {
    if (!requestError) return;

    setError(toMessage(errorInfo, "Unable to fetch transactions. Please try again."));
    dispatch(clearTransactionsAction());
  }, [requestError, errorInfo, dispatch]);

  const pending = (transactions ?? []).filter(
    (t) => String(t.status).toLowerCase() === "pending"
  ).length;

  const showSkeleton = transactions === null && !error;

  return (
    <>
      <PageHeader title="Wallet" back={false} showWallet={false} />

      <div className="space-y-6 px-4 pt-6">
        {/* Balance */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          <Card className="relative overflow-hidden p-0">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 size-44 rounded-full bg-primary/20 blur-3xl"
            />

            <div className="relative bg-gradient-to-br from-primary/15 via-primary/5 to-transparent px-4 py-8 text-center">
              <p className="inline-flex items-center gap-1.5 text-sm text-muted">
                <WalletIcon className="h-4 w-4" />
                Available balance
              </p>

              {balance === null ? (
                <Skeleton className="mx-auto mt-3 h-12 w-44" />
              ) : (
                <AnimatedNumber
                  value={balance}
                  className="mt-2 block text-[40px] font-bold leading-[48px] text-accent"
                />
              )}

              {pending > 0 && (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-warning/10 px-3 py-1 text-xs font-semibold text-warning">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-warning opacity-75" />
                    <span className="relative inline-flex size-2 rounded-full bg-warning" />
                  </span>
                  {pending} {pending === 1 ? "request" : "requests"} awaiting review
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 p-4">
              <Link href="/user/wallet/deposit">
                <Button className="w-full">
                  <ArrowDownToLine className="h-5 w-5" />
                  Deposit
                </Button>
              </Link>
              <Link href="/user/wallet/withdraw">
                <Button variant="outline" className="w-full">
                  <ArrowUpFromLine className="h-5 w-5" />
                  Withdraw
                </Button>
              </Link>
            </div>
          </Card>
        </motion.div>

        {/* Recent transactions */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08, ease: EASE }}
        >
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-[17px] font-semibold">Recent transactions</h2>

            {count > RECENT && (
              <Link
                href="/user/wallet/transactions"
                className="text-sm font-medium text-primary"
              >
                View all
              </Link>
            )}
          </div>

          {error && transactions !== null && (
            <div
              role="alert"
              className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs"
            >
              <span className="text-danger">{error}</span>
              <button
                type="button"
                onClick={fetchTransactions}
                className="font-semibold text-primary"
              >
                Retry
              </button>
            </div>
          )}

          {showSkeleton ? (
            <TxnSkeleton />
          ) : error && transactions === null ? (
            <ErrorState
              title="Unable to load transactions"
              description={error}
              onRetry={fetchTransactions}
              retrying={loading}
            />
          ) : transactions && transactions.length === 0 ? (
            <EmptyState
              icon={<Receipt className="h-7 w-7" />}
              title="No transactions yet"
              hint="Deposits, withdrawals and bet results will appear here."
              action={
                <Link href="/user/wallet/deposit">
                  <Button size="sm">Make your first deposit</Button>
                </Link>
              }
            />
          ) : transactions ? (
            <Card className="divide-y divide-border px-4">
              {transactions.slice(0, RECENT).map((t, i) => (
                <TxnRow key={t.id} t={t} index={i} />
              ))}
            </Card>
          ) : null}

          {transactions && transactions.length > 0 && (
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted">
              <Clock className="h-3.5 w-3.5" />
              Deposits are credited after admin verification.
            </p>
          )}
        </motion.section>
      </div>
    </>
  );
}