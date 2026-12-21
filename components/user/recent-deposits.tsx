"use client";

import { motion } from "framer-motion";
import { Check, Clock, Receipt, X } from "lucide-react";

import { cn, formatDateTime, inr } from "@/lib/utils";
import { TransactionsResponse } from "@/types/matches/responses";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Skeleton } from "@/components/skeletons/skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface Props {
  transactions?: TransactionsResponse["results"];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

const STATUS_ICON: Record<string, { icon: React.ElementType; tint: string }> = {
  pending: { icon: Clock, tint: "bg-warning/15 text-warning" },
  approved: { icon: Check, tint: "bg-primary/15 text-primary" },
  rejected: { icon: X, tint: "bg-danger/15 text-danger" },
};

const SHOWN = 4;

export function RecentDeposits({ transactions, loading, error, onRetry }: Props) {
  return (
    <section className="pb-4">
      <h2 className="mb-2 text-[17px] font-semibold">Recent deposit requests</h2>

      {loading ? (
        <Card className="space-y-4 px-4 py-5" role="status" aria-busy="true">
          <span className="sr-only">Loading deposit requests</span>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="size-9 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton variant="text" className="h-4 w-20" />
                <Skeleton variant="text" className="h-3 w-28" />
              </div>
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          ))}
        </Card>
      ) : error ? (
        <Card>
          <ErrorState
            size="sm"
            title="Unable to load deposit history"
            description={error}
            onRetry={onRetry}
          />
        </Card>
      ) : !transactions || transactions.length === 0 ? (
        <Card>
          <EmptyState
            size="sm"
            icon={<Receipt className="h-6 w-6" />}
            title="No deposit requests yet"
            hint="Your submitted deposit requests will appear here."
          />
        </Card>
      ) : (
        <Card className="divide-y divide-border px-4">
          {transactions.slice(0, SHOWN).map((d, i) => {
            const style = STATUS_ICON[String(d.status).toLowerCase()] ?? {
              icon: Receipt,
              tint: "bg-elevated text-muted",
            };
            const Icon = style.icon;

            return (
              <motion.div
                key={d.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.25 }}
                className="flex items-center gap-3 py-3"
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-xl",
                    style.tint
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold tabular-nums">
                    {inr(Number(d.amount), false)}
                  </p>
                  <p className="text-xs text-muted">{formatDateTime(d.created_at)}</p>
                </div>

                <StatusBadge status={d.status} />
              </motion.div>
            );
          })}
        </Card>
      )}
    </section>
  );
}