"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpFromLine,
  ChevronDown,
  Clock,
  Landmark,
  Smartphone
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import {
  clearGetWithdrawRequestsAction,
  clearWithdrawPaidAction,
  clearWithdrawRejectAction,
  getWithdrawRequestsAction,
  withdrawPaidAction,
  withdrawRejectAction,
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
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
import { cn, formatDateTime, inr } from "@/lib/utils";
import { AdminWithdraw } from "@/types/matches/responses";

const PAGE_SIZE = 10;

const STRIPE: Record<string, string> = {
  pending: "bg-warning",
  paid: "bg-primary",
  approved: "bg-primary",
  rejected: "bg-danger",
};

function WithdrawalsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status" aria-busy="true">
      <span className="sr-only">Loading withdrawal requests</span>
      {Array.from({ length: rows }).map((_, i) => (
        <Card key={i} className="overflow-hidden p-0">
          <div className="flex">
            <span className="w-1 shrink-0 bg-border" />
            <div className="flex flex-1 items-center gap-3 p-4">
              <Skeleton className="size-10 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-3 w-1/4" />
              </div>
              <div className="space-y-2">
                <Skeleton className="ml-auto h-6 w-20" />
                <Skeleton className="ml-auto h-5 w-14 rounded-full" />
              </div>
              <Skeleton className="size-5 shrink-0 rounded" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 text-sm">
      <span className="text-muted">{label}</span>
      <span className="flex items-center gap-1 text-right font-mono">
        {value || "—"}
        {value && <CopyButton value={value} label={`${label} copied`} />}
      </span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-elevated px-3.5 py-2.5">
      <p className="pb-1 pt-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
        {title}
      </p>
      <div className="divide-y divide-border">{children}</div>
    </div>
  );
}

export default function AdminWithdrawals() {
  const dispatch = useAppDispatch();

  const {
    loading: listLoading,
    successData: listData,
    error: listError,
    errorInfo: listErrorInfo,
  } = useAppSelector((state) => state.getWithdrawRequestsReducer);

  const {
    loading: paidLoading,
    successData: paidData,
    error: paidError,
    errorInfo: paidErrorInfo,
  } = useAppSelector((state) => state.withdrawPaidReducer);

  const {
    loading: rejectLoading,
    successData: rejectData,
    error: rejectError,
    errorInfo: rejectErrorInfo,
  } = useAppSelector((state) => state.withdrawRejectReducer);

  const [tab, setTab] = useState<"pending" | "history">("pending");
  const [withdrawals, setWithdrawals] = useState<AdminWithdraw[]>([]);
  const [total, setTotal] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [fetchError, setFetchError] = useState("");

  const [loaded, setLoaded] = useState(false);
  const [searchKey, setSearchKey] = useState(0);

  const clearSearch = () => {
    setSearch("");
    setSearchKey((k) => k + 1);
    setPage(1);
  };

  const isInitialLoad = listLoading || (!loaded && !fetchError);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [reload, setReload] = useState(0);

  const [open, setOpen] = useState<number | null>(null);
  const [paid, setPaid] = useState<AdminWithdraw | null>(null);
  const [paidNote, setPaidNote] = useState("");
  const [rej, setRej] = useState<AdminWithdraw | null>(null);
  const [rejectNote, setRejectNote] = useState("");

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  // List success
  useEffect(() => {
    if (!listData) return;

    setWithdrawals(listData.results);
    setTotal(listData.count);
    setLoaded(true);
    if (tab === "pending") setPendingCount(listData.count);

    dispatch(clearGetWithdrawRequestsAction());
  }, [listData, tab, dispatch]);

  // List error
  useEffect(() => {
    if (!listError) return;
    setFetchError(errMsg(listErrorInfo, "Failed to load withdrawals"));
    setLoaded(true);
    dispatch(clearGetWithdrawRequestsAction());
  }, [listError, listErrorInfo, dispatch]);

  // Fetch withdrawals
  useEffect(() => {
    setFetchError("");

    const params = new URLSearchParams({
      status: tab,
      page: String(page),
      page_size: String(PAGE_SIZE),
    });

    if (search.trim()) params.set("search", search.trim());

    dispatch(
      getWithdrawRequestsAction({
        endPoint: `/api/payments/withdrawals/?${params.toString()}`,
      })
    );

    return () => {
      dispatch(clearGetWithdrawRequestsAction());
    };
  }, [dispatch, tab, page, search, reload]);

  // List success
  useEffect(() => {
    if (!listData) return;

    setWithdrawals(listData.results);
    setTotal(listData.count);
    if (tab === "pending") setPendingCount(listData.count);

    dispatch(clearGetWithdrawRequestsAction());
  }, [listData, tab, dispatch]);

  // List error
  useEffect(() => {
    if (!listError) return;
    setFetchError(errMsg(listErrorInfo, "Failed to load withdrawals"));
    dispatch(clearGetWithdrawRequestsAction());
  }, [listError, listErrorInfo, dispatch]);

  // Paid success
  useEffect(() => {
    if (!paidData) return;

    toast.success(paidData.message || "Withdrawal marked as paid");

    setPaid(null);
    setPaidNote("");
    setOpen(null);
    setReload((prev) => prev + 1);
    dispatch(clearWithdrawPaidAction());
  }, [paidData, dispatch]);

  // Paid error
  useEffect(() => {
    if (!paidError) return;
    toast.error(errMsg(paidErrorInfo, "Failed to mark withdrawal as paid"));
    dispatch(clearWithdrawPaidAction());
  }, [paidError, paidErrorInfo, dispatch]);

  // Reject success
  useEffect(() => {
    if (!rejectData) return;

    toast.success(rejectData.message || "Withdrawal rejected");

    setRej(null);
    setRejectNote("");
    setOpen(null);
    setReload((prev) => prev + 1);
    dispatch(clearWithdrawRejectAction());
  }, [rejectData, dispatch]);

  // Reject error
  useEffect(() => {
    if (!rejectError) return;
    toast.error(errMsg(rejectErrorInfo, "Failed to reject withdrawal"));
    dispatch(clearWithdrawRejectAction());
  }, [rejectError, rejectErrorInfo, dispatch]);

  const handleTabChange = (value: "pending" | "history") => {
    setTab(value);
    setPage(1);
    setOpen(null);
  };

  const handlePaid = () => {
    if (!paid) return;
    dispatch(
      withdrawPaidAction({
        endPoint: `/api/payments/withdrawals/${paid.id}/pay/`,
        admin_note: paidNote.trim(),
      })
    );
  };

  const handleReject = () => {
    if (!rej) return;
    dispatch(
      withdrawRejectAction({
        endPoint: `/api/payments/withdrawals/${rej.id}/reject/`,
        admin_note: rejectNote.trim(),
      })
    );
  };

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Withdrawal requests"
        subtitle="Review and process user withdrawal requests."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xs flex-1">
          <Tabs
            id="wd"
            value={tab}
            onChange={handleTabChange}
            tabs={[
              { value: "pending", label: `Pending (${pendingCount})` },
              { value: "history", label: "History" },
            ]}
          />
        </div>

        <SearchInput
          key={searchKey}
          className="sm:max-w-sm"
          placeholder="Search mobile, name, UPI or account..."
          onSearch={handleSearch}
        />
      </div>

      {isInitialLoad ? (
        <WithdrawalsSkeleton />
      ) : fetchError ? (
        <Card>
          <ErrorState
            title="Unable to load withdrawals"
            description={fetchError}
            onRetry={() => setReload((r) => r + 1)}
          />
        </Card>
      ) : withdrawals.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ArrowUpFromLine className="h-7 w-7" />}
            title={
              search
                ? "No matching withdrawals"
                : tab === "pending"
                  ? "No pending withdrawals"
                  : "No withdrawal history"
            }
            hint={
              search
                ? "Try a different name, mobile number or account."
                : tab === "pending"
                  ? "New withdrawal requests will appear here."
                  : "Processed withdrawals will show up here."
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
          {withdrawals.map((w) => {
            const on = open === w.id;
            const isUpi = w.method === "upi";
            const MethodIcon = isUpi ? Smartphone : Landmark;

            return (
              <motion.div key={w.id} variants={itemVariants}>
                <Card
                  className={cn(
                    "overflow-hidden p-0 transition-shadow",
                    on ? "shadow-md ring-1 ring-primary/30" : "hover:shadow-md"
                  )}
                >
                  <div className="flex">
                    <span className={cn("w-1 shrink-0", STRIPE[w.status] ?? "bg-border")} />

                    <div className="min-w-0 flex-1">
                      <button
                        onClick={() => setOpen(on ? null : w.id)}
                        aria-expanded={on}
                        className="flex w-full items-center gap-3 p-4 text-left"
                      >
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-info/10 text-info">
                          <MethodIcon className="h-5 w-5" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold">{w.user.name}</p>
                          <p className="truncate text-xs text-muted">
                            +91 {w.user.mobile} · {isUpi ? "UPI" : "Bank transfer"}
                          </p>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted">
                            <Clock className="h-3 w-3" />
                            {formatDateTime(w.created_at)}
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-1.5">
                          <span className="text-xl font-bold tabular-nums">
                            {inr(Number(w.amount), false)}
                          </span>
                          <StatusBadge status={w.status} />
                        </div>

                        <ChevronDown
                          className={cn(
                            "h-5 w-5 shrink-0 text-muted transition-transform duration-300",
                            on && "rotate-180 text-primary"
                          )}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                          >
                            <div className="space-y-3 border-t border-border p-4">
                              <div className="grid gap-3 md:grid-cols-2">
                                <Section title="Payment details">
                                  {isUpi ? (
                                    <Detail label="UPI ID" value={w.upi_id || ""} />
                                  ) : (
                                    <>
                                      <Detail label="Account holder" value={w.account_holder_name || ""} />
                                      <Detail label="Bank name" value={w.bank_name || ""} />
                                      <Detail label="Account number" value={w.account_number || ""} />
                                      <Detail label="IFSC" value={w.ifsc_code || ""} />
                                    </>
                                  )}
                                  <Detail label="Amount" value={String(w.amount)} />
                                </Section>

                                <Section title="Request">
                                  <Detail label="User" value={w.user.name} />
                                  <Detail label="Mobile" value={w.user.mobile} />
                                  <Detail label="Requested at" value={formatDateTime(w.created_at)} />
                                  {w.processed_at && (
                                    <Detail label="Processed at" value={formatDateTime(w.processed_at)} />
                                  )}
                                  {w.processed_by_name && (
                                    <Detail label="Processed by" value={w.processed_by_name} />
                                  )}
                                </Section>
                              </div>

                              {w.admin_note && (
                                <div className="rounded-xl border border-border bg-surface p-3">
                                  <p className="text-xs text-muted">Admin note</p>
                                  <p className="mt-1 text-sm">{w.admin_note}</p>
                                </div>
                              )}

                              {w.status === "pending" && (
                                <div className="flex gap-2 pt-1">
                                  <Button
                                    size="sm"
                                    className="flex-1 sm:flex-none"
                                    onClick={() => {
                                      setPaidNote("");
                                      setPaid(w);
                                    }}
                                  >
                                    Mark as paid
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="danger"
                                    className="flex-1 sm:flex-none"
                                    onClick={() => {
                                      setRejectNote("");
                                      setRej(w);
                                    }}
                                  >
                                    Reject
                                  </Button>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* Pagination */}
      {!fetchError && total > 0 && (
        <Pagination
          page={page}
          total={total}
          pageSize={PAGE_SIZE}
          itemLabel="requests"
          onPageChange={(p) => {
            setOpen(null);
            setPage(p);
          }}
        />
      )}

      {/* Mark as paid modal */}
      <Modal
        open={!!paid}
        onClose={() => {
          if (!paidLoading) setPaid(null);
        }}
        title="Mark withdrawal as paid"
        description={
          paid
            ? `Confirm that you have sent ${inr(Number(paid.amount), false)} to the user.`
            : undefined
        }
        footer={
          <>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setPaid(null)}
              disabled={paidLoading}
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handlePaid}
              loading={paidLoading}
              disabled={paidLoading}
            >
              Confirm paid
            </Button>
          </>
        }
      >
        <Input
          placeholder="Admin note (optional)"
          value={paidNote}
          onChange={(e) => setPaidNote(e.target.value)}
        />
      </Modal>

      {/* Reject modal */}
      <Modal
        open={!!rej}
        onClose={() => {
          if (!rejectLoading) setRej(null);
        }}
        title="Reject withdrawal?"
        description="The withdrawal amount will be returned to the user's wallet."
        footer={
          <>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setRej(null)}
              disabled={rejectLoading}
            >
              Cancel
            </Button>
            <Button
              variant="dangerSolid"
              className="flex-1"
              onClick={handleReject}
              loading={rejectLoading}
              disabled={rejectLoading}
            >
              Reject withdrawal
            </Button>
          </>
        }
      >
        <Input
          placeholder="Reason for rejection (optional)"
          value={rejectNote}
          onChange={(e) => setRejectNote(e.target.value)}
        />
      </Modal>
    </div>
  );
}