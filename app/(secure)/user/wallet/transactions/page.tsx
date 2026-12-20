
"use client";

import { Receipt } from "lucide-react";
import { useEffect, useState } from "react";

import { clearTransactionsAction, transactionsAction } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { TransactionsResponse } from "@/types/matches/responses";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Pagination } from "@/components/common/pagination";
import { Skeleton } from "@/components/skeletons/skeleton";
import { Card } from "@/components/ui/card";
import { Chips } from "@/components/ui/tabs";
import { PageHeader } from "@/components/user/page-header";
import { TxnRow } from "@/components/user/txn-row";

type F = "all" | "deposit" | "withdrawal" | "bets" | "adjustment";

const PAGE_SIZE = 10;

const FILTER_TYPES: Record<Exclude<F, "all">, string> = {
  deposit: "deposit",
  withdrawal: "withdrawal,withdrawal_refund",
  bets: "bet_placed,bet_won,bet_lost,bet_refund",
  adjustment: "adjustment",
};

export default function Transactions() {
  const dispatch = useAppDispatch();

  const [error, setError] = useState("");
  const [transactions, setTransactions] = useState<
    TransactionsResponse["results"]
  >([]);
  const [total, setTotal] = useState(0);
  const [f, setF] = useState<F>("all");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);

  const {
    loading: transactionsLoading,
    successData: transactionsSuccessData,
    error: transactionsError,
    errorInfo: transactionsErrorInfo,
  } = useAppSelector((state) => state.transactionsReducer);

  // Fetch transactions based on selected filter and page
  useEffect(() => {
    setError("");

    const params = new URLSearchParams({
      page: String(page),
      page_size: String(PAGE_SIZE),
    });

    if (f !== "all") {
      params.set("type", FILTER_TYPES[f]);
    }

    dispatch(
      transactionsAction({
        endPoint: `/api/wallet/transactions/?${params.toString()}`,
      })
    );

    return () => {
      dispatch(clearTransactionsAction());
    };
  }, [dispatch, f, page, reload]);

  // Handle success
  useEffect(() => {
    if (!transactionsSuccessData) return;

    setTransactions(transactionsSuccessData.results || []);
    setTotal(transactionsSuccessData.count || 0);
    setError("");

    dispatch(clearTransactionsAction());
  }, [transactionsSuccessData, dispatch]);

  // Handle error
  useEffect(() => {
    if (!transactionsError) return;

    setError(
      transactionsErrorInfo ||
      "Unable to fetch transactions. Please try again."
    );

    dispatch(clearTransactionsAction());
  }, [transactionsError, transactionsErrorInfo, dispatch]);

  const handleFilterChange = (value: F) => {
    setF(value);
    setPage(1);
  };

  return (
    <>
      <PageHeader title="Transactions" />

      <div className="space-y-4 px-4 pt-4">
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

        {transactionsLoading ? (
          <Card className="space-y-4 px-4 py-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton
                  variant="circle"
                  className="h-10 w-10 shrink-0"
                />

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
              setReload((prev) => prev + 1);
            }}
          />
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={<Receipt className="h-7 w-7" />}
            title="No transactions"
            hint="Nothing matches this filter yet."
          />
        ) : (
          <Card className="divide-y divide-border px-4">
            {transactions.map((t) => (
              <TxnRow key={t.id} t={t} />
            ))}
          </Card>
        )}

        {!transactionsLoading && !error && total > 0 && (
          <Pagination
            page={page}
            total={total}
            pageSize={PAGE_SIZE}
            itemLabel="transactions"
            onPageChange={setPage}
          />
        )}
      </div>
    </>
  );
}
