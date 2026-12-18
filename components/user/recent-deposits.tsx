"use client";

import { Receipt } from "lucide-react";

import { formatDateTime, inr } from "@/lib/utils";
import { TransactionsResponse } from "@/types/matches/responses";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Skeleton } from "@/components/skeletons/skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface Props {
  transactions?: TransactionsResponse["results"]["transactions"];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function RecentDeposits({
  transactions,
  loading,
  error,
  onRetry,
}: Props) {
  return (
    <section className="pb-4">
      <h2 className="mb-2 text-[17px] font-semibold">
        Recent deposit requests
      </h2>

      {loading ? (
        <Card className="space-y-4 px-4 py-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="space-y-2">
                <Skeleton variant="text" className="h-4 w-20" />
                <Skeleton variant="text" className="h-3 w-28" />
              </div>
              <Skeleton variant="rect" className="h-6 w-16 rounded-full" />
            </div>
          ))}
        </Card>
      ) : error ? (
        <ErrorState
          description={error}
          onRetry={onRetry}
        />
      ) : transactions?.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-7 w-7" />}
          title="No deposit requests yet"
          hint="Your submitted deposit requests will appear here."
        />
      ) : transactions ? (
        <Card className="divide-y divide-border px-4">
          {transactions.slice(0, 4).map((d) => (
            <div
              key={d.id}
              className="flex items-center justify-between py-3"
            >
              <div>
                <p className="text-sm font-semibold tabular-nums">
                  {inr(Number(d.amount), false)}
                </p>
                <p className="text-xs text-muted">
                  {formatDateTime(d.created_at)}
                </p>
              </div>

              <StatusBadge status={d.status} />
            </div>
          ))}
        </Card>
      ) : null}
    </section>
  );
}