"use client";

import { ArrowLeft, ChevronLeft, ChevronRight, Info, Receipt } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { BETS_BY_MATCH } from "@/constants";
import { formatDateTime } from "@/lib/utils";
import { betsByMatchAction, clearBetsByMatchAction } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

import { EmptyState } from "@/components/common/empty-state";
import { Skeleton } from "@/components/skeletons/skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const PAGE_SIZE = 10;

const money = (v: string | number) => `₹${Number(v).toLocaleString("en-IN")}`;
const isWon = (s: unknown) => String(s).toLowerCase() === "won";

function OptionChip({ option }: { option: string }) {
  const isA = option === "option_a";
  const isB = option === "option_b";

  if (!isA && !isB) {
    return (
      <span className="text-xs text-muted">—</span>
    );
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${isA ? "bg-primary/10 text-primary" : "bg-info/10 text-info"
        }`}
    >
      {isA ? "Option A" : "Option B"}
    </span>
  );
}

function UserAvatar({ name }: { name?: string }) {
  return (
    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
      {(name?.trim().charAt(0) || "?").toUpperCase()}
    </div>
  );
}

export default function AdminMatchBetsPage() {
  const params = useParams();
  const id = String(params.id);

  const dispatch = useAppDispatch();
  const [page, setPage] = useState(1);

  const { loading, successData, errorInfo } = useAppSelector(
    (state) => state.betsByMatchReducer
  );

  const betsData = successData?.data;
  const bets = betsData?.results ?? [];
  const totalBets = betsData?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalBets / PAGE_SIZE));

  const fetchBets = useCallback(() => {
    dispatch(
      betsByMatchAction({
        endPoint: `${BETS_BY_MATCH}${id}/bets/?page=${page}&page_size=${PAGE_SIZE}`,
      })
    );
  }, [dispatch, id, page]);

  useEffect(() => {
    fetchBets();
  }, [fetchBets]);

  useEffect(() => {
    return () => {
      dispatch(clearBetsByMatchAction());
    };
  }, [dispatch]);

  const paginationText = useMemo(() => {
    if (totalBets === 0) return "Showing 0 bets";
    const from = (page - 1) * PAGE_SIZE + 1;
    const to = Math.min(page * PAGE_SIZE, totalBets);
    return `Showing ${from}–${to} of ${totalBets} bets`;
  }, [page, totalBets]);

  const goToPage = (next: number) => {
    if (next < 1 || next > totalPages) return;
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="space-y-4">
        <Link
          href={`/admin/match/${id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to match details
        </Link>

        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Match bets</h1>
            <p className="mt-1 text-sm text-muted">Every bet placed on this match.</p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 shadow-sm">
            <div className="rounded-xl bg-primary/10 p-2 text-primary">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted">Total bets</p>
              <p className="text-xl font-bold leading-tight tabular-nums">{totalBets}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bets */}
      <Card className="overflow-hidden p-0">
        {loading ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-4">
                <Skeleton className="size-9 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/5" />
                </div>
                <Skeleton className="hidden h-4 w-16 sm:block" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            ))}
          </div>
        ) : errorInfo ? (
          <EmptyState
            icon={<Info className="h-7 w-7" />}
            title="Unable to load bets"
            hint={String(errorInfo)}
            action={<Button onClick={fetchBets}>Try again</Button>}
          />
        ) : bets.length === 0 ? (
          <EmptyState
            icon={<Receipt className="h-7 w-7" />}
            title="No bets found"
            hint="No users have placed bets on this match yet."
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 border-b border-border bg-elevated text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">User</th>
                    <th className="px-5 py-3.5 font-semibold">Selected option</th>
                    <th className="px-5 py-3.5 font-semibold">Stake</th>
                    <th className="px-5 py-3.5 font-semibold">Odds</th>
                    <th className="px-5 py-3.5 font-semibold">Potential payout</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 font-semibold">Placed at</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-border">
                  {bets.map((bet) => (
                    <tr key={bet.id} className="transition-colors hover:bg-elevated/50">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={bet.user.name} />
                          <div className="min-w-0">
                            <p className="truncate font-semibold">{bet.user.name}</p>
                            <p className="text-xs text-muted">{bet.user.mobile}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <OptionChip option={bet.chosen_option} />
                      </td>
                      <td className="px-5 py-3.5 font-semibold tabular-nums">{money(bet.stake)}</td>
                      <td className="px-5 py-3.5 tabular-nums">{bet.odds}x</td>
                      <td className={`px-5 py-3.5 font-semibold tabular-nums ${isWon(bet.status) ? "text-primary" : ""}`}>
                        {money(bet.potential_payout)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={bet.status} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-muted">
                        {formatDateTime(bet.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-border md:hidden">
              {bets.map((bet) => (
                <div key={bet.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <UserAvatar name={bet.user.name} />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{bet.user.name}</p>
                        <p className="text-xs text-muted">{bet.user.mobile}</p>
                      </div>
                    </div>
                    <StatusBadge status={bet.status} />
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-elevated p-3 text-sm">
                    <div>
                      <p className="text-xs text-muted">Selected option</p>
                      <div className="mt-1">
                        <OptionChip option={bet.chosen_option} />
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted">Odds</p>
                      <p className="mt-1 font-semibold tabular-nums">{bet.odds}x</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted">Stake</p>
                      <p className="mt-1 font-semibold tabular-nums">{money(bet.stake)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted">Potential payout</p>
                      <p className={`mt-1 font-semibold tabular-nums ${isWon(bet.status) ? "text-primary" : ""}`}>
                        {money(bet.potential_payout)}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-muted">Placed {formatDateTime(bet.created_at)}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {!loading && !errorInfo && totalBets > 0 && (
          <div className="flex flex-col gap-3 border-t border-border bg-elevated/40 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-center text-sm text-muted sm:text-left">{paginationText}</p>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Previous
              </Button>

              <span className="min-w-24 text-center text-sm font-medium tabular-nums">
                {page} <span className="text-muted">/ {totalPages}</span>
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => goToPage(page + 1)}
              >
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}