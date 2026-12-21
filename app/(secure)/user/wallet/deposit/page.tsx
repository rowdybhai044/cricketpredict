"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, ImagePlus, Info, UploadCloud, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { LIMITS, TRANSACTIONS } from "@/constants";
import { cn, inr } from "@/lib/utils";
import {
  clearGetQRAction,
  clearMakeDepositAction,
  clearTransactionsAction,
  getQRAction,
  makeDepositAction,
  transactionsAction,
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { GetQRResponse, TransactionsResponse } from "@/types/matches/responses";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Skeleton } from "@/components/skeletons/skeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { DepositSubmitted } from "@/components/user/deposit-submitted";
import { PageHeader } from "@/components/user/page-header";
import { RecentDeposits } from "@/components/user/recent-deposits";

const MAX_SIZE = 5 * 1024 * 1024;
const QUICK = [500, 1000, 2000, 5000];

const toMessage = (info: unknown, fallback: string) =>
  typeof info === "string" && info ? info : fallback;

function StepTitle({ n, title }: { n: number; title: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-fg">
        {n}
      </span>
      <h2 className="font-semibold">{title}</h2>
    </div>
  );
}

export default function Deposit() {
  const dispatch = useAppDispatch();
  const inputRef = useRef<HTMLInputElement>(null);

  const [qr, setQR] = useState<GetQRResponse["qr"] | null>(null);
  const [qrLoaded, setQrLoaded] = useState(false);
  const [qrError, setQrError] = useState("");
  const [qrImgFailed, setQrImgFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  const [amount, setAmount] = useState("");
  const [utr, setUtr] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);

  const [submitted, setSubmitted] = useState(false);
  const [submittedAmount, setSubmittedAmount] = useState("");
  const [submittedUtr, setSubmittedUtr] = useState("");

  const [transactions, setTransactions] = useState<TransactionsResponse["results"] | null>(null);
  const [txnError, setTxnError] = useState("");

  const amt = Number(amount) || 0;
  const amtErr =
    amount && amt < LIMITS.minDeposit
      ? `Minimum deposit is ${inr(LIMITS.minDeposit, false)}.`
      : "";
  const utrErr = utr && utr.length !== 12 ? "UTR must be 12 digits." : "";
  const valid = amt >= LIMITS.minDeposit && utr.length === 12;

  const {
    loading: getQRLoading,
    successData: getQRSuccessData,
    error: getQRError,
    errorInfo: getQRErrorInfo,
  } = useAppSelector((state) => state.getQRReducer);

  const {
    loading: makeDepositLoading,
    successData: makeDepositSuccessData,
    error: makeDepositError,
    errorInfo: makeDepositErrorInfo,
  } = useAppSelector((state) => state.makeDepositReducer);

  const {
    loading: transactionsLoading,
    successData: transactionsSuccessData,
    error: transactionsError,
    errorInfo: transactionsErrorInfo,
  } = useAppSelector((state) => state.transactionsReducer);

  const fetchQR = useCallback(() => {
    setQrError("");
    setQrImgFailed(false);
    dispatch(getQRAction());
  }, [dispatch]);

  const fetchTransactions = useCallback(() => {
    setTxnError("");
    dispatch(transactionsAction({ endPoint: `${TRANSACTIONS}?type=deposit` }));
  }, [dispatch]);

  // initial load; stale results from other pages must not leak in or out
  useEffect(() => {
    dispatch(clearMakeDepositAction());
    fetchQR();
    fetchTransactions();

    return () => {
      dispatch(clearGetQRAction());
      dispatch(clearTransactionsAction());
      dispatch(clearMakeDepositAction());
    };
  }, [dispatch, fetchQR, fetchTransactions]);

  useEffect(() => {
    if (!getQRSuccessData) return;
    setQR(getQRSuccessData.qr ?? null);
    setQrLoaded(true);
    dispatch(clearGetQRAction());
  }, [getQRSuccessData, dispatch]);

  useEffect(() => {
    if (!getQRError) return;
    setQrError(toMessage(getQRErrorInfo, "Unable to load payment QR."));
    setQrLoaded(true);
    dispatch(clearGetQRAction());
  }, [getQRError, getQRErrorInfo, dispatch]);

  useEffect(() => {
    if (!transactionsSuccessData) return;
    setTransactions(transactionsSuccessData.results || []);
    setTxnError("");
    dispatch(clearTransactionsAction());
  }, [transactionsSuccessData, dispatch]);

  useEffect(() => {
    if (!transactionsError) return;
    setTxnError(toMessage(transactionsErrorInfo, "Unable to load deposit history."));
    dispatch(clearTransactionsAction());
  }, [transactionsError, transactionsErrorInfo, dispatch]);

  // deposit request submitted
  useEffect(() => {
    if (!makeDepositSuccessData) return;

    setSubmitted(true);
    setAmount("");
    setUtr("");
    setFile(null);
    setFilePreview(null);

    dispatch(clearMakeDepositAction());
    fetchTransactions();
  }, [makeDepositSuccessData, dispatch, fetchTransactions]);

  useEffect(() => {
    if (!makeDepositError) return;
    toast.error(toMessage(makeDepositErrorInfo, "Unable to submit deposit request."));
    dispatch(clearMakeDepositAction());
  }, [makeDepositError, makeDepositErrorInfo, dispatch]);

  // preview URL lifecycle
  useEffect(() => {
    return () => {
      if (filePreview) URL.revokeObjectURL(filePreview);
    };
  }, [filePreview]);

  const pickFile = (selected?: File) => {
    if (!selected) return;

    if (!selected.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      return;
    }
    if (selected.size > MAX_SIZE) {
      toast.error("Image size must be less than 5 MB.");
      return;
    }

    setFile(selected);
    setFilePreview(URL.createObjectURL(selected));
  };

  const copyUpi = async () => {
    if (!qr?.upi_id) return;

    try {
      await navigator.clipboard.writeText(qr.upi_id);
      setCopied(true);
      toast.success("UPI ID copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't copy. Select the UPI ID and copy it manually.");
    }
  };

  const submit = () => {
    if (!valid || makeDepositLoading) return;

    // captured here so the success screen never depends on live form state
    setSubmittedAmount(amount);
    setSubmittedUtr(utr);

    const formData = new FormData();
    formData.append("amount", amount);
    formData.append("utr", utr);
    if (file) formData.append("screenshot", file);

    dispatch(makeDepositAction(formData));
  };

  if (submitted) {
    return (
      <DepositSubmitted
        amount={submittedAmount}
        utr={submittedUtr}
        onAnother={() => setSubmitted(false)}
      />
    );
  }

  const qrPending = !qrLoaded && !qrError;
  const txnPending = transactions === null && !txnError;
  const showHistory = txnPending || !!txnError || (transactions?.length ?? 0) > 0;

  return (
    <>
      <PageHeader title="Deposit" />

      <div className="space-y-5 px-4 pb-10 pt-4">
        {/* Step 1 */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="overflow-hidden p-0">
            <div className="border-b border-border bg-gradient-to-b from-primary/10 to-transparent p-4">
              <StepTitle n={1} title="Scan & pay using any UPI app" />
            </div>

            <div className="p-5 text-center">
              {qrPending ? (
                <div className="mx-auto flex size-56 items-center justify-center rounded-2xl border border-border bg-white p-3">
                  <Skeleton className="size-48 rounded-lg" />
                </div>
              ) : qrError ? (
                <ErrorState
                  size="sm"
                  title="Unable to load QR"
                  description={qrError}
                  onRetry={fetchQR}
                  retrying={getQRLoading}
                />
              ) : qr?.qr_image && !qrImgFailed ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="mx-auto flex size-56 items-center justify-center rounded-3xl border border-border bg-white p-3 shadow-lg ring-1 ring-primary/20"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qr.qr_image}
                    alt="UPI payment QR code"
                    onError={() => setQrImgFailed(true)}
                    className="size-48 object-contain"
                  />
                </motion.div>
              ) : (
                <EmptyState
                  size="sm"
                  icon={<ImagePlus className="h-6 w-6" />}
                  title="QR unavailable"
                  hint="The payment QR can't be shown right now. Try again in a moment."
                  action={
                    <Button size="sm" variant="outline" onClick={fetchQR}>
                      Reload
                    </Button>
                  }
                />
              )}

              {qr?.upi_id && (
                <button
                  type="button"
                  onClick={copyUpi}
                  className="mx-auto mt-5 flex items-center gap-2 rounded-full bg-elevated px-4 py-2 text-sm ring-1 ring-border transition-all hover:ring-primary/40 active:scale-95"
                >
                  <span className="font-mono">{qr.upi_id}</span>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={copied ? "ok" : "copy"}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      transition={{ duration: 0.12 }}
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-primary" />
                      ) : (
                        <Copy className="h-4 w-4 text-muted" />
                      )}
                    </motion.span>
                  </AnimatePresence>
                </button>
              )}

              <p className="mt-3 text-xs text-muted">Google Pay · PhonePe · Paytm · BHIM</p>
            </div>
          </Card>
        </motion.div>

        {/* Step 2 */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08 }}
        >
          <Card className="space-y-5 p-5">
            <StepTitle n={2} title="Submit your payment details" />

            <div>
              <Field
                label="Amount"
                helper={`Minimum deposit ${inr(LIMITS.minDeposit, false)}`}
                error={amtErr}
              >
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted">₹</span>
                  <Input
                    className="pl-8 tabular-nums"
                    inputMode="numeric"
                    placeholder="500"
                    value={amount}
                    disabled={makeDepositLoading}
                    onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  />
                </div>
              </Field>

              <div className="mt-2 flex flex-wrap gap-2">
                {QUICK.map((v) => (
                  <button
                    key={v}
                    type="button"
                    disabled={makeDepositLoading}
                    onClick={() => setAmount(String(v))}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium tabular-nums transition-all active:scale-95",
                      amount === String(v)
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:bg-elevated"
                    )}
                  >
                    ₹{v.toLocaleString("en-IN")}
                  </button>
                ))}
              </div>
            </div>

            <Field
              label="UTR number"
              helper={
                utr.length > 0 && utr.length < 12
                  ? `${utr.length}/12 digits`
                  : "Find it in your UPI app under transaction details."
              }
              error={utrErr}
            >
              <Input
                className="font-mono tracking-wide"
                inputMode="numeric"
                placeholder="12-digit UTR"
                value={utr}
                disabled={makeDepositLoading}
                onChange={(e) => setUtr(e.target.value.replace(/\D/g, "").slice(0, 12))}
              />
            </Field>

            <div>
              <span className="text-sm font-medium">
                Screenshot <span className="font-normal text-muted">(optional)</span>
              </span>

              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  pickFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />

              <AnimatePresence mode="wait" initial={false}>
                {file && filePreview ? (
                  <motion.div
                    key="preview"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-1.5 flex items-center gap-3 rounded-2xl border border-border bg-elevated p-2"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={filePreview}
                      alt="Payment screenshot preview"
                      className="size-14 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{file.name}</p>
                      <p className="text-xs text-muted">{(file.size / 1024).toFixed(0)} KB</p>
                    </div>
                    <button
                      type="button"
                      aria-label="Remove screenshot"
                      disabled={makeDepositLoading}
                      onClick={() => {
                        setFile(null);
                        setFilePreview(null);
                      }}
                      className="rounded-full p-2 text-muted transition-colors hover:bg-surface hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </motion.div>
                ) : (
                  <motion.button
                    key="drop"
                    type="button"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => inputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDrag(true);
                    }}
                    onDragLeave={() => setDrag(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDrag(false);
                      pickFile(e.dataTransfer.files?.[0]);
                    }}
                    className={cn(
                      "group mt-1.5 flex w-full flex-col items-center gap-1 rounded-2xl border-2 border-dashed bg-gradient-to-b from-elevated to-surface py-6 text-sm text-muted transition-all",
                      drag ? "scale-[1.02] border-primary bg-primary/5" : "border-border hover:border-primary/60"
                    )}
                  >
                    <UploadCloud className="h-6 w-6 transition-transform group-hover:-translate-y-0.5" />
                    Upload payment screenshot
                    <span className="text-xs">Helps us verify faster · max 5 MB</span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </Card>
        </motion.div>

        <div className="flex gap-3 rounded-2xl bg-info/10 p-3 text-sm text-info">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Amount will be credited after admin verification. Usually within 15–30 minutes.</p>
        </div>

        <div>
          <Button
            className="w-full"
            disabled={!valid || makeDepositLoading}
            loading={makeDepositLoading}
            onClick={submit}
          >
            {valid ? `Submit request · ${inr(amt, false)}` : "Submit request"}
          </Button>
          {!valid && (
            <p className="mt-2 text-center text-xs text-muted">
              {amt < LIMITS.minDeposit
                ? "Enter the amount you paid"
                : "Enter the 12-digit UTR to continue"}
            </p>
          )}
        </div>

        {showHistory && (
          <RecentDeposits
            transactions={transactions ?? undefined}
            loading={txnPending || (transactionsLoading && transactions === null)}
            error={txnError || null}
            onRetry={fetchTransactions}
          />
        )}
      </div>
    </>
  );
}