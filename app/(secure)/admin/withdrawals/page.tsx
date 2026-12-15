"use client";

import { useEffect, useState } from "react";
import {
  ChevronDown,
  ArrowUpFromLine,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  getWithdrawRequestsAction,
  clearGetWithdrawRequestsAction,
  withdrawPaidAction,
  clearWithdrawPaidAction,
  withdrawRejectAction,
  clearWithdrawRejectAction,
} from "@/store/actions";

import { cn, formatDateTime, inr } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/copy-button";
import { EmptyState } from "@/components/empty-state";
import { AdminWithdraw } from "@/types/matches/responses";

const PAGE_SIZE = 10;

function Detail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 text-sm">
      <span className="text-muted">{label}</span>

      <span className="flex items-center gap-1 font-mono text-right">
        {value || "—"}
        {value && (
          <CopyButton
            value={value}
            label={`${label} copied`}
          />
        )}
      </span>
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

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [reload, setReload] = useState(0);

  const [open, setOpen] = useState<number | null>(null);
  const [paid, setPaid] = useState<AdminWithdraw | null>(null);
  const [paidNote, setPaidNote] = useState("");
  const [rej, setRej] = useState<AdminWithdraw | null>(null);
  const [rejectNote, setRejectNote] = useState("");

  // Fetch withdrawals
  useEffect(() => {
    const params = new URLSearchParams({
      status: tab,
      page: String(page),
      page_size: String(PAGE_SIZE),
    });

    if (search.trim()) {
      params.set("search", search.trim());
    }

    dispatch(
      getWithdrawRequestsAction({
        endPoint: `/api/payments/withdrawals/?${params.toString()}`,
      })
    );

    return () => {
      dispatch(clearGetWithdrawRequestsAction());
    };
  }, [dispatch, tab, page, search, reload]);

  // Handle list success
  useEffect(() => {
    if (!listData) return;

    setWithdrawals(listData.results);
    setTotal(listData.count);
    dispatch(clearGetWithdrawRequestsAction());
  }, [listData, dispatch]);

  // Handle list error
  useEffect(() => {
    if (!listError) return;

    const message =
      (listErrorInfo as any)?.message || "Failed to load withdrawals";

    toast.error(message);
    dispatch(clearGetWithdrawRequestsAction());
  }, [listError, listErrorInfo, dispatch]);

  // Handle paid success
  useEffect(() => {
    if (!paidData) return;

    toast.success(paidData.message || "Withdrawal marked as paid");

    setPaid(null);
    setPaidNote("");
    setReload((prev) => prev + 1);

    dispatch(clearWithdrawPaidAction());
  }, [paidData, dispatch]);

  // Handle paid error
  useEffect(() => {
    if (!paidError) return;

    toast.error(
      (paidErrorInfo as any)?.message || "Failed to mark withdrawal as paid"
    );

    dispatch(clearWithdrawPaidAction());
  }, [paidError, paidErrorInfo, dispatch]);

  // Handle reject success
  useEffect(() => {
    if (!rejectData) return;

    toast.success(rejectData.message || "Withdrawal rejected");

    setRej(null);
    setRejectNote("");
    setReload((prev) => prev + 1);

    dispatch(clearWithdrawRejectAction());
  }, [rejectData, dispatch]);

  // Handle reject error
  useEffect(() => {
    if (!rejectError) return;

    toast.error(
      (rejectErrorInfo as any)?.message || "Failed to reject withdrawal"
    );

    dispatch(clearWithdrawRejectAction());
  }, [rejectError, rejectErrorInfo, dispatch]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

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
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Withdrawal requests</h1>
        <p className="mt-1 text-sm text-muted">
          Review and process user withdrawal requests.
        </p>
      </div>

      <div className="max-w-xs">
        <Tabs
          id="wd"
          value={tab}
          onChange={handleTabChange}
          tabs={[
            { value: "pending", label: "Pending" },
            { value: "history", label: "History" },
          ]}
        />
      </div>

      <div className="max-w-sm">
        <Input
          placeholder="Search mobile, name, UPI or account number..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {listLoading ? (
        <Card className="p-8 text-center text-sm text-muted">
          Loading withdrawals...
        </Card>
      ) : withdrawals.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ArrowUpFromLine className="h-7 w-7" />}
            title={
              tab === "pending"
                ? "No pending withdrawals"
                : "No withdrawal history"
            }
            hint="Withdrawal requests will appear here."
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {withdrawals.map((w) => {
            const on = open === w.id;

            return (
              <Card key={w.id} className="overflow-hidden">
                <button
                  onClick={() => setOpen(on ? null : w.id)}
                  aria-expanded={on}
                  className="flex w-full items-center gap-3 p-4 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {w.user.name}
                    </p>

                    <p className="text-xs text-muted">
                      +91 {w.user.mobile} ·{" "}
                      {w.method === "upi" ? "UPI" : "Bank transfer"} ·{" "}
                      {formatDateTime(w.created_at)}
                    </p>
                  </div>

                  <span className="text-xl font-bold tabular-nums">
                    {inr(Number(w.amount), false)}
                  </span>

                  <StatusBadge
                    status={w.status}
                    className="hidden sm:inline-flex"
                  />

                  <ChevronDown
                    className={cn(
                      "h-5 w-5 text-muted transition-transform",
                      on && "rotate-180"
                    )}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-border px-4 py-3">
                        <Detail label="User" value={w.user.name} />
                        <Detail label="Mobile" value={w.user.mobile} />
                        <Detail label="Amount" value={String(w.amount)} />
                        <Detail
                          label="Payment method"
                          value={w.method === "upi" ? "UPI" : "Bank transfer"}
                        />

                        {w.method === "upi" ? (
                          <Detail
                            label="UPI ID"
                            value={w.upi_id || ""}
                          />
                        ) : (
                          <>
                            <Detail
                              label="Account holder"
                              value={w.account_holder_name || ""}
                            />
                            <Detail
                              label="Bank name"
                              value={w.bank_name || ""}
                            />
                            <Detail
                              label="Account number"
                              value={w.account_number || ""}
                            />
                            <Detail
                              label="IFSC"
                              value={w.ifsc_code || ""}
                            />
                          </>
                        )}

                        <Detail
                          label="Requested at"
                          value={formatDateTime(w.created_at)}
                        />

                        {w.processed_at && (
                          <Detail
                            label="Processed at"
                            value={formatDateTime(w.processed_at)}
                          />
                        )}

                        {w.processed_by_name && (
                          <Detail
                            label="Processed by"
                            value={w.processed_by_name}
                          />
                        )}

                        {w.admin_note && (
                          <div className="mt-3 rounded-lg bg-muted/10 p-3">
                            <p className="text-xs text-muted">Admin note</p>
                            <p className="mt-1 text-sm">{w.admin_note}</p>
                          </div>
                        )}

                        {w.status === "pending" && (
                          <div className="mt-4 flex gap-2">
                            <Button
                              size="sm"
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
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {total > PAGE_SIZE && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted">
            Page {page} of {totalPages} · {total} requests
          </p>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((prev) => prev - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((prev) => prev + 1)}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Mark as paid modal */}
      <Modal
        open={!!paid}
        onClose={() => setPaid(null)}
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
        onClose={() => setRej(null)}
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