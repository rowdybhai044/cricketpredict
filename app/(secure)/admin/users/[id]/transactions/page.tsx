"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Receipt, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  clearGetUserByIDAction,
  clearTransactionsAction,
  getUserByIDAction,
  transactionsAction,
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { TransactionsResponse } from "@/types/matches/responses";

import { Avatar, PageHeader, errMsg } from "@/components/admin/shared";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Pagination } from "@/components/common/pagination";
import { Skeleton } from "@/components/skeletons/skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chips } from "@/components/ui/tabs";
import { TxnRow } from "@/components/user/txn-row";
import { cn, inr } from "@/lib/utils";

type F = "all" | "deposit" | "withdrawal" | "bets" | "adjustment";
type Txns = TransactionsResponse["results"];

interface UserSummary {
  id: number;
  name: string;
  mobile: string;
  role: string;
  wallet_balance: string;
  is_active: boolean;
}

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

function dayLabel(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Earlier";

  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(new Date()) - start(d)) / 86_400_000);

  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";

  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function groupByDay(items: Txns) {
  const groups = new Map<string, Txns>();
  items.forEach((t) => {
    const key = dayLabel(t.created_at);
    groups.set(key, [...(groups.get(key) ?? []), t]);
  });
  return Array.from(groups.entries());
}

/** Adjustment details the list API may include; hidden when absent. */
function ExtraLine({ t }: { t: Txns[number] }) {
  const x = t as unknown as {
    description?: string;
    reference?: string;
    balance_after?: string;
  };

  const parts = [
    x.description,
    x.balance_after != null && x.balance_after !== ""
      ? `Balance ${inr(Number(x.balance_after))}`
      : "",
  ].filter(Boolean);

  if (!parts.length && !x.reference) return null;

  return (
    <div className="-mt-1 space-y-0.5 pb-3 pl-[3.25rem] text-xs text-muted">
      {parts.length > 0 && <p className="break-words">{parts.join(" · ")}</p>}
      {x.reference && <p className="break-all font-mono text-[11px]">Ref {x.reference}</p>}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-3" role="status" aria-busy="true">
      <span className="sr-only">Loading transactions</span>
      <Skeleton className="h-3 w-16" />
      <Card className="space-y-4 px-4 py-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="size-10 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton variant="text" className="h-4 w-40" />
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

export default function AdminUserTransactions() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();

  const validId = /^\d+$/.test(String(id));

  const [f, setF] = useState<F>("all");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);

  const [transactions, setTransactions] = useState<Txns>([]);
  const [total, setTotal] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  const [user, setUser] = useState<UserSummary | null>(null);
  const [userError, setUserError] = useState("");

  const { loading, successData, error: requestError, errorInfo } = useAppSelector(
    (s) => s.transactionsReducer
  );

  const {
    loading: userLoading,
    successData: userData,
    error: userReqError,
    errorInfo: userErrorInfo,
  } = useAppSelector((s) => s.getUserByIDReducer);

  /* ------------------------------- user header ------------------------------ */

  const fetchUser = useCallback(() => {
    if (!validId) return;
    setUserError("");
    dispatch(getUserByIDAction({ endPoint: `/api/auth/admin/${id}/` }));
  }, [dispatch, id, validId]);

  useEffect(() => {
    dispatch(clearGetUserByIDAction());
    fetchUser();
    return () => {
      dispatch(clearGetUserByIDAction());
    };
  }, [dispatch, fetchUser]);

  useEffect(() => {
    const data = (userData as { data?: UserSummary } | null)?.data;
    if (!data) return;
    setUser(data);
    setUserError("");
  }, [userData]);

  useEffect(() => {
    if (!userReqError) return;
    setUserError(errMsg(userErrorInfo, "Unable to load this account."));
    dispatch(clearGetUserByIDAction());
  }, [userReqError, userErrorInfo, dispatch]);

  /* ------------------------------ transactions ------------------------------ */

  const fetchTransactions = useCallback(() => {
    if (!validId) return;
    setError("");

    const params = new URLSearchParams({
      page: String(page),
      page_size: String(PAGE_SIZE),
      user_id: String(id),
    });
    if (f !== "all") params.set("type", FILTER_TYPES[f]);

    dispatch(
      transactionsAction({ endPoint: `/api/wallet/transactions/?${params.toString()}` })
    );
  }, [dispatch, f, page, id, validId]);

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

    setError(errMsg(errorInfo, "Unable to fetch transactions. Please try again."));
    dispatch(clearTransactionsAction());
  }, [requestError, errorInfo, dispatch]);

  /* -------------------------------- handlers -------------------------------- */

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

  const refreshAll = () => {
    fetchUser();
    setReload((r) => r + 1);
  };

  const groups = useMemo(() => groupByDay(transactions), [transactions]);

  const showSkeleton = !loaded && !error;
  const refreshing = loaded && loading;

  /* ---------------------------------- view ---------------------------------- */

  if (!validId) {
    return (
      <Card>
        <ErrorState
          title="Invalid account"
          description="This account link isn't valid."
          action={
            <Link href="/admin/users">
              <Button size="sm" variant="outline">Back to users</Button>
            </Link>
          }
        />
      </Card>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="space-y-4">
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to users
        </Link>

        <PageHeader
          title="Wallet transactions"
          subtitle="Every wallet movement for this account."
          action={
            <Button variant="outline" onClick={refreshAll} disabled={loading || userLoading}>
              <RefreshCw className={cn("mr-2 h-4 w-4", (loading || userLoading) && "animate-spin")} />
              Refresh
            </Button>
          }
        />
      </div>

      {/* Account header */}
      {user ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="overflow-hidden p-0">
            <div className="flex flex-col gap-4 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar name={user.name || user.mobile} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-semibold">{user.name || "Unnamed user"}</p>
                    <StatusBadge status={user.is_active ? "active" : "inactive"} />
                  </div>
                  <p className="text-sm tabular-nums text-muted">+91 {user.mobile}</p>
                </div>
              </div>

              <div className="rounded-xl bg-surface/80 px-4 py-3 ring-1 ring-border backdrop-blur sm:text-right">
                <p className="text-xs text-muted">Wallet balance</p>
                <p className="text-2xl font-bold tabular-nums">{inr(Number(user.wallet_balance))}</p>
              </div>
            </div>
          </Card>
        </motion.div>
      ) : userError ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-2.5 text-sm"
        >
          <span className="text-danger">{userError}</span>
          <button type="button" onClick={fetchUser} className="font-semibold text-primary">
            Retry
          </button>
        </div>
      ) : (
        <Card className="flex items-center justify-between gap-4 p-4" role="status" aria-busy="true">
          <span className="sr-only">Loading account</span>
          <div className="flex items-center gap-3">
            <Skeleton variant="circle" className="size-10" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="h-12 w-32 rounded-xl" />
        </Card>
      )}

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex items-end justify-between gap-3">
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
            className="flex-1"
          />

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

        {/* a refresh failed but rows are still on screen */}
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
          <ListSkeleton />
        ) : error && !loaded ? (
          <Card>
            <ErrorState
              title="Unable to load transactions"
              description={error}
              onRetry={() => setReload((r) => r + 1)}
              retrying={loading}
            />
          </Card>
        ) : transactions.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Receipt className="h-7 w-7" />}
              title={f === "all" ? "No transactions yet" : `No ${FILTER_LABEL[f]}`}
              hint={
                f === "all"
                  ? "This account hasn't had any wallet activity."
                  : "Nothing matches this filter."
              }
              action={
                f !== "all" ? (
                  <Button variant="outline" size="sm" onClick={() => handleFilterChange("all")}>
                    Show all transactions
                  </Button>
                ) : undefined
              }
            />
          </Card>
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
                    <div key={t.id}>
                      <TxnRow t={t} index={i} />
                      <ExtraLine t={t} />
                    </div>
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
    </div>
  );
}