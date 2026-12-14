"use client";

import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BETS_BY_MATCH } from "@/constants";
import { formatDateTime } from "@/lib/utils";
import {
  betsByMatchAction,
  clearBetsByMatchAction,
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

const PAGE_SIZE = 10;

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

  useEffect(() => {
    dispatch(
      betsByMatchAction({
        endPoint: `${BETS_BY_MATCH}${id}/bets/?page=${page}&page_size=${PAGE_SIZE}`,
      })
    );
  }, [dispatch, id, page]);

  useEffect(() => {
    return () => {
      dispatch(clearBetsByMatchAction());
    };
  }, [dispatch]);

  const paginationText = useMemo(() => {
    if (totalBets === 0) return "Showing 0 bets";

    const from = (page - 1) * PAGE_SIZE + 1;
    const to = Math.min(page * PAGE_SIZE, totalBets);

    return `Showing ${from}-${to} of ${totalBets} bets`;
  }, [page, totalBets]);

  const goToPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages) return;
    setPage(nextPage);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <Link
          href={`/admin/match/${id}`}
          className="inline-flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Match Details
        </Link>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Match Bets
            </h1>
            <p className="mt-1 text-sm text-muted">
              View all bets placed on this match.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-elevated px-4 py-3">
            <p className="text-xs text-muted">Total Bets</p>
            <p className="text-xl font-bold text-foreground">
              {totalBets}
            </p>
          </div>
        </div>
      </div>

      {/* Bets Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <p className="text-sm text-muted">Loading bets...</p>
          </div>
        ) : errorInfo ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-sm text-danger">
              {errorInfo}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                dispatch(
                  betsByMatchAction({
                    endPoint: `${BETS_BY_MATCH}${id}/bets/?page=${page}&page_size=${PAGE_SIZE}`,
                  })
                )
              }
            >
              Try Again
            </Button>
          </div>
        ) : bets.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-2 p-6 text-center">
            <p className="font-semibold text-foreground">
              No bets found
            </p>
            <p className="text-sm text-muted">
              No users have placed bets on this match yet.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-elevated text-xs uppercase text-muted">
                  <tr>
                    <th className="px-5 py-4 font-semibold">User</th>
                    <th className="px-5 py-4 font-semibold">Selected Option</th>
                    <th className="px-5 py-4 font-semibold">Stake</th>
                    <th className="px-5 py-4 font-semibold">Odds</th>
                    <th className="px-5 py-4 font-semibold">Potential Payout</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Placed At</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-border">
                  {bets.map((bet) => (
                    <tr key={bet.id} className="hover:bg-elevated/50">
                      <td className="px-5 py-4">
                        <p className="font-medium text-foreground">
                          {bet.user.name}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {bet.user.mobile}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-medium text-foreground">
                        {bet.chosen_option === "option_a"
                          ? "Option A"
                          : "Option B"}
                      </td>

                      <td className="px-5 py-4 font-medium text-foreground">
                        ₹{Number(bet.stake).toLocaleString("en-IN")}
                      </td>

                      <td className="px-5 py-4 text-foreground">
                        {bet.odds}
                      </td>

                      <td className="px-5 py-4 font-medium text-foreground">
                        ₹
                        {Number(bet.potential_payout).toLocaleString("en-IN")}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={bet.status} />
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-muted">
                        {formatDateTime(bet.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-border md:hidden">
              {bets.map((bet) => (
                <div key={bet.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-foreground">
                        {bet.user.name}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {bet.user.mobile}
                      </p>
                    </div>

                    <StatusBadge status={bet.status} />
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted">Selected Option</p>
                      <p className="mt-1 font-medium text-foreground">
                        {bet.chosen_option === "option_a"
                          ? "Option A"
                          : "Option B"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted">Stake</p>
                      <p className="mt-1 font-medium text-foreground">
                        ₹{Number(bet.stake).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted">Odds</p>
                      <p className="mt-1 font-medium text-foreground">
                        {bet.odds}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted">Potential Payout</p>
                      <p className="mt-1 font-medium text-foreground">
                        ₹
                        {Number(bet.potential_payout).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-muted">
                    Placed: {formatDateTime(bet.created_at)}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {!loading && !errorInfo && totalBets > 0 && (
          <div className="flex flex-col gap-3 border-t border-border p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">
              {paginationText}
            </p>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>

              <span className="min-w-20 text-center text-sm text-muted">
                Page {page} of {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => goToPage(page + 1)}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}