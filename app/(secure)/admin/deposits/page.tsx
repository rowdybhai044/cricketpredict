
"use client";

import { ArrowDownToLine, ImageIcon, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { formatDateTime, inr } from "@/lib/utils";
import {
  clearDepositApproveAction,
  clearDepositRejectAction,
  clearGetDepositRequestsAction,
  depositApproveAction,
  depositRejectAction,
  getDepositRequestsAction,
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

import { CopyButton } from "@/components/copy-button";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Tabs } from "@/components/ui/tabs";
import { AdminDeposit } from "@/types/matches/responses";

const PAGE_SIZE = 10;
const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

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

  const [pendingCount, setPendingCount] = useState(0);

  const [shot, setShot] = useState<AdminDeposit | null>(null);
  const [rej, setRej] = useState<AdminDeposit | null>(null);
  const [reason, setReason] = useState("");

  // Fetch deposit requests
  const fetchDeposits = useCallback(() => {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(PAGE_SIZE),
      status: tab,
    });

    if (search.trim()) {
      params.set("search", search.trim());
    }

    dispatch(
      getDepositRequestsAction({
        endPoint: `/api/payments/deposits/?${params.toString()}`,
      })
    );
  }, [dispatch, page, tab, search]);

  useEffect(() => {
    fetchDeposits();
  }, [fetchDeposits]);

  // Handle list success
  useEffect(() => {
    if (!listData) return;

    if (tab === "pending") {
      setPendingCount(listData.count);
    }
  }, [listData, tab]);

  // Handle approve success
  useEffect(() => {
    if (!approveData) return;

    toast.success(
      approveData.message || "Deposit approved successfully.",
      {
        description: `${inr(Number(approveData.deposit.amount), false)} credited to the user's wallet.`,
      }
    );

    dispatch(clearDepositApproveAction());
    fetchDeposits();
  }, [approveData, dispatch, fetchDeposits]);

  // Handle reject success
  useEffect(() => {
    if (!rejectData) return;

    toast.success(rejectData.message || "Deposit rejected.");

    setRej(null);
    setReason("");

    dispatch(clearDepositRejectAction());
    fetchDeposits();
  }, [rejectData, dispatch, fetchDeposits]);

  // Handle API errors
  useEffect(() => {
    if (!listError) return;

    toast.error(listErrorInfo || "Unable to fetch deposit requests.");
    dispatch(clearGetDepositRequestsAction());
  }, [listError, listErrorInfo, dispatch]);

  useEffect(() => {
    if (!approveError) return;

    toast.error(approveErrorInfo || "Unable to approve deposit.");
    dispatch(clearDepositApproveAction());
  }, [approveError, approveErrorInfo, dispatch]);

  useEffect(() => {
    if (!rejectError) return;

    toast.error(rejectErrorInfo || "Unable to reject deposit.");
    dispatch(clearDepositRejectAction());
  }, [rejectError, rejectErrorInfo, dispatch]);

  const deposits = (listData?.results || []) as AdminDeposit[];
  const totalCount = listData?.count || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  // Approve deposit
  const handleApprove = (deposit: AdminDeposit) => {
    if (approveLoading) return;

    dispatch(
      depositApproveAction({
        endPoint: `/api/payments/deposits/${deposit.id}/approve/`,
      })
    );
  };

  // Reject deposit
  const handleReject = () => {
    if (!rej || rejectLoading) return;

    dispatch(
      depositRejectAction({
        endPoint: `/api/payments/deposits/${rej.id}/reject/`,
        admin_note: reason.trim(),
      })
    );
  };

  // Resolve screenshot URL
  const getScreenshotUrl = (path: string) => {
    if (path.startsWith("http")) return path;

    return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Deposit requests</h1>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xs">
          <Tabs
            id="dep"
            value={tab}
            onChange={(value) => {
              setTab(value);
              setPage(1);
            }}
            tabs={[
              {
                value: "pending",
                label: `Pending (${pendingCount})`,
              },
              {
                value: "history",
                label: "History",
              },
            ]}
          />
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input
            className="pl-9"
            placeholder="Search mobile, name or UTR..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {listLoading ? (
        <Card className="p-8 text-center text-sm text-muted">
          Loading deposit requests...
        </Card>
      ) : deposits.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ArrowDownToLine className="h-7 w-7" />}
            title={
              tab === "pending"
                ? "No pending deposits"
                : "No deposit history"
            }
            hint="New requests will show up here."
          />
        </Card>
      ) : (
        <>
          <Card className="divide-y divide-border">
            {deposits.map((d) => (
              <div
                key={d.id}
                className="flex flex-col gap-3 p-4 md:flex-row md:items-center"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{d.user.name}</p>
                  <p className="text-xs text-muted">
                    +91 {d.user.mobile}
                  </p>
                  <p className="text-xs text-muted">
                    {formatDateTime(d.created_at)}
                  </p>
                </div>

                <p className="text-xl font-bold tabular-nums md:w-28">
                  {inr(Number(d.amount), false)}
                </p>

                <div className="flex items-center gap-1 font-mono text-sm md:w-48">
                  <span className="truncate">{d.utr}</span>
                  <CopyButton value={d.utr} label="UTR copied" />
                </div>

                <div className="md:w-28">
                  {d.screenshot ? (
                    <button
                      type="button"
                      onClick={() => setShot(d)}
                      className="flex items-center gap-2 rounded-lg border border-border bg-elevated px-2.5 py-1.5 text-xs text-muted hover:text-foreground"
                    >
                      <ImageIcon className="h-4 w-4" />
                      View
                    </button>
                  ) : (
                    <span className="text-xs text-muted">
                      No screenshot
                    </span>
                  )}
                </div>

                {d.status === "pending" ? (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      disabled={approveLoading || rejectLoading}
                      onClick={() => handleApprove(d)}
                    >
                      Approve
                    </Button>

                    <Button
                      size="sm"
                      variant="danger"
                      disabled={approveLoading || rejectLoading}
                      onClick={() => {
                        setReason("");
                        setRej(d);
                      }}
                    >
                      Reject
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1 md:w-28">
                    <StatusBadge status={d.status} />
                    {d.admin_note && (
                      <p className="max-w-40 truncate text-xs text-muted">
                        {d.admin_note}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </Card>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">
              Page {page} of {totalPages} · {totalCount} requests
            </p>

            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1 || listLoading}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>

              <Button
                size="sm"
                variant="outline"
                disabled={page >= totalPages || listLoading}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Screenshot preview */}
      <Modal
        open={!!shot}
        onClose={() => setShot(null)}
        title="Payment screenshot"
        description={
          shot
            ? `${inr(Number(shot.amount), false)} · UTR ${shot.utr}`
            : undefined
        }
      >
        {shot?.screenshot && (
          <div className="flex max-h-[70vh] items-center justify-center overflow-auto rounded-xl bg-elevated p-2">
            <img
              src={getScreenshotUrl(shot.screenshot)}
              alt="Deposit payment screenshot"
              className="max-h-[65vh] max-w-full rounded-lg object-contain"
            />
          </div>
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
