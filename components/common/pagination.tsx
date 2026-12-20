
"use client";

import { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

interface PaginationProps {
  page: number;
  total: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
}

export function Pagination({
  page,
  total,
  pageSize = 10,
  onPageChange,
  itemLabel = "records",
}: PaginationProps) {
  const role = localStorage.getItem("role")
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const paginationText = useMemo(() => {
    if (total === 0) return `Showing 0 ${itemLabel}`;

    const from = (page - 1) * pageSize + 1;
    const to = Math.min(page * pageSize, total);

    return `Showing ${from}–${to} of ${total} ${itemLabel}`;
  }, [page, total, pageSize, itemLabel]);

  const goToPage = (next: number) => {
    if (next < 1 || next > totalPages) return;

    onPageChange(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (total === 0) return null;

  return (
    <div className="flex flex-col gap-3 border-t border-border bg-elevated/40 p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-center text-sm text-muted sm:text-left">
        {paginationText}
      </p>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => goToPage(page - 1)}
        >
          {role === "user" ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <>
              <ChevronLeft className="mr-1 h-4 w-4" />
              Previous
            </>
          )}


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
          {role === "user" ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              Next
              <ChevronRight className="ml-1 h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
