"use client";

import { motion } from "framer-motion";
import {
  ArrowDownToLine,
  CheckCheck,
  Clock,
  ImageIcon,
  ZoomIn
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { cn, formatDateTime, inr } from "@/lib/utils";
import {
  clearDepositApproveAction,
  clearDepositRejectAction,
  clearGetDepositRequestsAction,
  depositApproveAction,
  depositRejectAction,
  getDepositRequestsAction,
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { AdminDeposit } from "@/types/matches/responses";

import {
  Avatar,
  PageHeader,
  SearchInput,
  errMsg,
  itemVariants,
  listVariants
} from "@/components/admin/shared";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Pagination } from "@/components/common/pagination";
import { CopyButton } from "@/components/copy-button";
import { Skeleton } from "@/components/skeletons/skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Tabs } from "@/components/ui/tabs";

const PAGE_SIZE = 10;
const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

const STRIPE: Record<string, string> = {
  pending: "bg-warning",
  approved: "bg-primary",
  rejected: "bg-danger",
};

function DepositsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status" aria-busy="true">
      <span className="sr-only">Loading deposit requests</span>
      {Array.from({ length: rows }).map((_, i) => (
        <Card key={i} className="overflow-hidden p-0">
          <div className="flex">
            <span className="w-1 shrink-0 bg-border" />
            <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 md:flex-row md:items-center">
              <div className="flex flex-1 items-center gap-3">
                <Skeleton variant="circle" className="size-10" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
              </div>
              <Skeleton className="h-7 w-24 md:w-32" />
              <div className="flex items-center gap-2 md:w-72">
                <Skeleton className="h-9 flex-1 rounded-lg" />
                <Skeleton className="size-10 rounded-lg" />
              </div>
              <div className="flex gap-2 md:w-48">
                <Skeleton className="h-8 flex-1 rounded-lg" />
                <Skeleton className="h-8 flex-1 rounded-lg" />
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

export default function AdminDeposits() {
  const dispatch = useAppDispatch();

  const {
    loading: listLoading,
    successData: listData,
    error: listError,
    errorInfo: listErrorInfo,
  } = useAppSelector((state) => state.getDepositRequestsReducer);

  const {
    loading: approveLoading,
    successData: approveData,
    error: approveError,
    errorInfo: approveErrorInfo,
  } = useAppSelector((state) => state.depositApproveReducer);

  const {
    loading: rejectLoading,
    successData: rejectData,
    error: rejectError,
    errorInfo: rejectErrorInfo,
  } = useAppSelector((state) => state.depositRejectReducer);

  const [tab, setTab] = useState<"pending" | "history">("pending");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchKey, setSearchKey] = useState(0); // remounts SearchInput when cleared

  const clearSearch = () => {
    setSearch("");
    setSearchKey((k) => k + 1);
    setPage(1);
  };

  const [fetchError, setFetchError] = useState("");
  const isInitialLoad = listLoading || (!listData && !fetchError);

  const [pendingCount, setPendingCount] = useState(0);
  const [actingId, setActingId] = useState<AdminDeposit["id"] | null>(null);

  const [shot, setShot] = useState<AdminDeposit | null>(null);
  const [rej, setRej] = useState<AdminDeposit | null>(null);
  const [reason, setReason] = useState("");

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  // Fetch deposit requests
  const fetchDeposits = useCallback(() => {
    setFetchError("");

    const params = new URLSearchParams({
      page: String(page),
      page_size: String(PAGE_SIZE),
      status: tab,
    });

    if (search.trim()) params.set("search", search.trim());

    dispatch(
      getDepositRequestsAction({
        endPoint: `/api/payments/deposits/?${params.toString()}`,
      })
    );
  }, [dispatch, page, tab, search]);

  useEffect(() => {
    fetchDeposits();
  }, [fetchDeposits]);

  // List success
  useEffect(() => {
    if (!listData) return;
    if (tab === "pending") setPendingCount(listData.count);
  }, [listData, tab]);

  // Approve success
  useEffect(() => {
    if (!approveData) return;

    toast.success(approveData.message || "Deposit approved successfully.", {
      description: `${inr(Number(approveData.deposit.amount), false)} credited to the user's wallet.`,
    });

    setActingId(null);
    dispatch(clearDepositApproveAction());
    fetchDeposits();
  }, [approveData, dispatch, fetchDeposits]);

  // Reject success
  useEffect(() => {
    if (!rejectData) return;

    toast.success(rejectData.message || "Deposit rejected.");

    setRej(null);
    setReason("");
    dispatch(clearDepositRejectAction());
    fetchDeposits();
  }, [rejectData, dispatch, fetchDeposits]);

  // Errors
  useEffect(() => {
    if (!listError) return;
    setFetchError(errMsg(listErrorInfo, "Unable to fetch deposit requests."));
    dispatch(clearGetDepositRequestsAction());
  }, [listError, listErrorInfo, dispatch]);

  useEffect(() => {
    if (!approveError) return;
    toast.error(errMsg(approveErrorInfo, "Unable to approve deposit."));
    setActingId(null);
    dispatch(clearDepositApproveAction());
  }, [approveError, approveErrorInfo, dispatch]);

  useEffect(() => {
    if (!rejectError) return;
    toast.error(errMsg(rejectErrorInfo, "Unable to reject deposit."));
    dispatch(clearDepositRejectAction());
  }, [rejectError, rejectErrorInfo, dispatch]);

  const deposits = (listData?.results || []) as AdminDeposit[];
  const totalCount = listData?.count || 0;

  const handleApprove = (deposit: AdminDeposit) => {
    if (approveLoading) return;
    setActingId(deposit.id);

    dispatch(
      depositApproveAction({
        endPoint: `/api/payments/deposits/${deposit.id}/approve/`,
      })
    );
  };

  const handleReject = () => {
    if (!rej || rejectLoading) return;

    dispatch(
      depositRejectAction({
        endPoint: `/api/payments/deposits/${rej.id}/reject/`,
        admin_note: reason.trim(),
      })
    );
  };

  const getScreenshotUrl = (path: string) => {
    if (path.startsWith("http")) return path;
    return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  };

  const busy = approveLoading || rejectLoading;

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Deposit requests"
        subtitle="Verify payments and credit user wallets."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xs flex-1">
          <Tabs
            id="dep"
            value={tab}
            onChange={(value) => {
              setTab(value);
              setPage(1);
            }}
            tabs={[
              { value: "pending", label: `Pending (${pendingCount})` },
              { value: "history", label: "History" },
            ]}
          />
        </div>

        <SearchInput
          key={searchKey}
          className="sm:max-w-xs"
          placeholder="Search mobile, name or UTR..."
          onSearch={handleSearch}
        />
      </div>

      {/* Waiting banner */}
      {tab === "pending" && pendingCount > 0 && !listLoading && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3"
        >
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-warning opacity-75" />
            <span className="relative inline-flex size-2.5 rounded-full bg-warning" />
          </span>
          <p className="text-sm font-medium">
            {pendingCount} {pendingCount === 1 ? "request is" : "requests are"} waiting for review
          </p>
        </motion.div>
      )}

      {isInitialLoad ? (
        <DepositsSkeleton />
      ) : fetchError ? (
        <Card>
          <ErrorState
            title="Unable to load deposits"
            description={fetchError}
            onRetry={fetchDeposits}
          />
        </Card>
      ) : deposits.length === 0 ? (
        <Card>
          <EmptyState
            icon={
              tab === "pending" && !search ? (
                <CheckCheck className="h-7 w-7" />
              ) : (
                <ArrowDownToLine className="h-7 w-7" />
              )
            }
            title={
              search
                ? "No matching deposits"
                : tab === "pending"
                  ? "All caught up"
                  : "No deposit history"
            }
            hint={
              search
                ? "Try a different name, mobile number or UTR."
                : tab === "pending"
                  ? "There are no deposits waiting for review."
                  : "Processed deposits will show up here."
            }
            action={
              search ? (
                <Button variant="outline" onClick={clearSearch}>
                  Clear search
                </Button>
              ) : undefined
            }
          />
        </Card>
      ) : (
        <motion.div
          key={`${tab}-${page}-${search}`}
          variants={listVariants}
          initial="hidden"
          animate="show"
          className="space-y-3"
        >
          {deposits.map((d) => {
            const acting = actingId === d.id && approveLoading;

            return (
              <motion.div key={d.id} variants={itemVariants}>
                <Card className="overflow-hidden p-0 transition-shadow hover:shadow-md">
                  <div className="flex">
                    <span className={cn("w-1 shrink-0", STRIPE[d.status] ?? "bg-border")} />

                    <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 md:flex-row md:items-center">
                      {/* User */}
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <Avatar name={d.user.name} />
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{d.user.name}</p>
                          <p className="text-xs text-muted">+91 {d.user.mobile}</p>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted">
                            <Clock className="h-3 w-3" />
                            {formatDateTime(d.created_at)}
                          </p>
                        </div>
                      </div>

                      {/* Amount */}
                      <p className="text-2xl font-bold tabular-nums text-primary md:w-32 md:text-right">
                        {inr(Number(d.amount), false)}
                      </p>

                      {/* UTR + proof */}
                      <div className="flex items-center gap-2 md:w-72">
                        <div className="flex min-w-0 flex-1 items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 py-1.5 font-mono text-xs">
                          <span className="text-muted">UTR</span>
                          <span className="truncate">{d.utr}</span>
                          <CopyButton value={d.utr} label="UTR copied" />
                        </div>

                        {d.screenshot ? (
                          <button
                            type="button"
                            aria-label="View payment screenshot"
                            onClick={() => setShot(d)}
                            className="group relative size-10 shrink-0 overflow-hidden rounded-lg border border-border bg-elevated"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={getScreenshotUrl(d.screenshot)}
                              alt=""
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform group-hover:scale-110"
                            />
                            <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                              <ZoomIn className="h-4 w-4 text-white" />
                            </span>
                          </button>
                        ) : (
                          <span
                            title="No screenshot"
                            className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-dashed border-border text-muted"
                          >
                            <ImageIcon className="h-4 w-4" />
                          </span>
                        )}
                      </div>

                      {/* Actions / status */}
                      {d.status === "pending" ? (
                        <div className="flex gap-2 md:w-48">
                          <Button
                            size="sm"
                            className="flex-1"
                            loading={acting}
                            disabled={busy}
                            onClick={() => handleApprove(d)}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            className="flex-1"
                            disabled={busy}
                            onClick={() => {
                              setReason("");
                              setRej(d);
                            }}
                          >
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <div className="flex flex-col items-start gap-1 md:w-48 md:items-end">
                          <StatusBadge status={d.status} />
                          {d.admin_note && (
                            <p className="max-w-full truncate text-xs text-muted" title={d.admin_note}>
                              {d.admin_note}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {!fetchError && totalCount > 0 && (
        <Pagination
          page={page}
          total={totalCount}
          pageSize={PAGE_SIZE}
          itemLabel="requests"
          onPageChange={setPage}
        />
      )}

      {/* Screenshot preview */}
      <Modal
        open={!!shot}
        onClose={() => setShot(null)}
        title="Payment screenshot"
        description={shot ? `${inr(Number(shot.amount), false)} · UTR ${shot.utr}` : undefined}
      >
        {shot?.screenshot && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="flex max-h-[70vh] items-center justify-center overflow-auto rounded-xl bg-elevated p-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getScreenshotUrl(shot.screenshot)}
              alt="Deposit payment screenshot"
              className="max-h-[65vh] max-w-full rounded-lg object-contain"
            />
          </motion.div>
        )}
      </Modal>

      {/* Reject confirmation */}
      <Modal
        open={!!rej}
        onClose={() => {
          if (!rejectLoading) setRej(null);
        }}
        title="Reject deposit?"
        description="The user will see this request as rejected."
        footer={
          <>
            <Button
              variant="outline"
              className="flex-1"
              disabled={rejectLoading}
              onClick={() => setRej(null)}
            >
              Cancel
            </Button>
            <Button
              variant="dangerSolid"
              className="flex-1"
              loading={rejectLoading}
              disabled={rejectLoading}
              onClick={handleReject}
            >
              Reject
            </Button>
          </>
        }
      >
        <Input
          placeholder="Reason (optional)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </Modal>
    </div>
  );
}