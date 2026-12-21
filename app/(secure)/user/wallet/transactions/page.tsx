"use client";

import { motion } from "framer-motion";
import { Receipt } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { clearTransactionsAction, transactionsAction } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { TransactionsResponse } from "@/types/matches/responses";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Pagination } from "@/components/common/pagination";
import { Skeleton } from "@/components/skeletons/skeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chips } from "@/components/ui/tabs";
import { PageHeader } from "@/components/user/page-header";
import { TxnRow } from "@/components/user/txn-row";
import { cn } from "@/lib/utils";

type F = "all" | "deposit" | "withdrawal" | "bets" | "adjustment";
type Txns = TransactionsResponse["results"];

const PAGE_SIZE = 10;

const FILTER_TYPES: Record<Exclude<F, "all">, string> = {
  deposit: "deposit",
  withdrawal: "withdrawal,withdrawal_refund",
  bets: "bet_placed,bet_won,bet_lost,bet_refund",
  adjustment: "adjustment",
};

const FILTER_LABEL: Record<F, string> = {
  all: "transactions",
  deposit: "deposits",
  withdrawal: "withdrawals",
  bets: "bet transactions",
  adjustment: "adjustments",
};

const toMessage = (info: unknown, fallback: string) =>
  typeof info === "string" && info ? info : fallback;

function dayLabel(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Earlier";

  const start = (x: Date) =>
    new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(new Date()) - start(d)) / 86_400_000);

  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";

  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function groupByDay(items: Txns) {
  const groups = new Map<string, Txns>();
  items.forEach((t) => {
    const key = dayLabel(t.created_at);
    groups.set(key, [...(groups.get(key) ?? []), t]);
  });
  return Array.from(groups.entries());
}

function TxnListSkeleton() {
  return (
    <div className="space-y-3" role="status" aria-busy="true">
      <span className="sr-only">Loading transactions</span>
      <Skeleton className="h-3 w-16" />
      <Card className="space-y-4 px-4 py-5">
        {Array.from({ length: 6 }).map((_, i) => (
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
    </div>
  );
}

export default function Transactions() {
  const dispatch = useAppDispatch();

  const [f, setF] = useState<F>("all");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);

  const [transactions, setTransactions] = useState<Txns>([]);
  const [total, setTotal] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  const {
    loading,
    successData,
    error: requestError,
    errorInfo,
  } = useAppSelector((state) => state.transactionsReducer);

  const fetchTransactions = useCallback(() => {
    setError("");

    const params = new URLSearchParams({
      page: String(page),
      page_size: String(PAGE_SIZE),
    });
    if (f !== "all") params.set("type", FILTER_TYPES[f]);

    dispatch(
      transactionsAction({ endPoint: `/api/wallet/transactions/?${params.toString()}` })
    );
  }, [dispatch, f, page]);

  useEffect(() => {
    fetchTransactions();
    return () => {
      dispatch(clearTransactionsAction());
    };
  }, [dispatch, fetchTransactions, reload]);

  useEffect(() => {
    if (!successData) return;

    setTransactions(successData.results || []);
    setTotal(successData.count || 0);
    setLoaded(true);
    setError("");
    dispatch(clearTransactionsAction());
  }, [successData, dispatch]);

  useEffect(() => {
    if (!requestError) return;

    setError(toMessage(errorInfo, "Unable to fetch transactions. Please try again."));
    dispatch(clearTransactionsAction());
  }, [requestError, errorInfo, dispatch]);

  const handleFilterChange = (value: F) => {
    if (value === f) return;
    setF(value);
    setPage(1);
    // never show one filter's rows under another
    setTransactions([]);
    setTotal(0);
    setLoaded(false);
  };

  const handlePage = (p: number) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const groups = useMemo(() => groupByDay(transactions), [transactions]);

  const showSkeleton = !loaded && !error;
  const refreshing = loaded && loading;

  return (
    <>
      <PageHeader title="Transactions" />

      <div className="space-y-4 px-4 pt-4">
        <div className="flex items-end justify-between gap-3">
          <p className="text-sm text-muted">Every rupee in and out of your wallet.</p>
          {loaded && total > 0 && (
            <motion.span
              key={total}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold tabular-nums text-primary"
            >
              {total}
            </motion.span>
          )}
        </div>

        <Chips<F>
          value={f}
          onChange={handleFilterChange}
          items={[
            { value: "all", label: "All" },
            { value: "deposit", label: "Deposits" },
            { value: "withdrawal", label: "Withdrawals" },
            { value: "bets", label: "Bets" },
            { value: "adjustment", label: "Adjustments" },
          ]}
        />

        {/* refresh failed but rows are still on screen */}
        {error && loaded && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs"
          >
            <span className="text-danger">{error}</span>
            <button
              type="button"
              onClick={() => setReload((r) => r + 1)}
              className="font-semibold text-primary"
            >
              Retry
            </button>
          </div>
        )}

        {showSkeleton ? (
          <TxnListSkeleton />
        ) : error && !loaded ? (
          <ErrorState
            title="Unable to load transactions"
            description={error}
            onRetry={() => setReload((r) => r + 1)}
            retrying={loading}
          />
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={<Receipt className="h-7 w-7" />}
            title={f === "all" ? "No transactions yet" : `No ${FILTER_LABEL[f]}`}
            hint={
              f === "all"
                ? "Deposits, withdrawals and bet results will appear here."
                : "Nothing matches this filter yet."
            }
            action={
              f !== "all" ? (
                <Button variant="outline" size="sm" onClick={() => handleFilterChange("all")}>
                  Show all transactions
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div
            key={`${f}-${page}`}
            className={cn("space-y-4 transition-opacity duration-200", refreshing && "opacity-60")}
          >
            {groups.map(([label, rows]) => (
              <section key={label}>
                <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-muted">
                  {label}
                </h2>
                <Card className="divide-y divide-border px-4">
                  {rows.map((t, i) => (
                    <TxnRow key={t.id} t={t} index={i} />
                  ))}
                </Card>
              </section>
            ))}
          </div>
        )}

        {loaded && total > 0 && (
          <Pagination
            page={page}
            total={total}
            pageSize={PAGE_SIZE}
            itemLabel="transactions"
            onPageChange={handlePage}
          />
        )}
      </div>
    </>
  );
}