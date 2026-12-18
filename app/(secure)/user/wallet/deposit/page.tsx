"use client";

import { Copy, ImagePlus, Info, Receipt, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { LIMITS, TRANSACTIONS } from "@/constants";
import { cn, formatDateTime, inr } from "@/lib/utils";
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

import { ErrorState } from "@/components/common/error-state";
import { EmptyState } from "@/components/common/empty-state";
import { Skeleton } from "@/components/skeletons/skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { SuccessCheck } from "@/components/ui/success-check";
import { PageHeader } from "@/components/user/page-header";

export default function Deposit() {
  const dispatch = useAppDispatch()
  const [qr, setQR] = useState<GetQRResponse['qr']>();

  const [amount, setAmount] = useState("");
  const [utr, setUtr] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const amt = Number(amount) || 0;
  const amtErr = amount && amt < LIMITS.minDeposit ? `Minimum deposit is ${inr(LIMITS.minDeposit, false)}.` : "";
  const utrErr = utr && utr.length !== 12 ? "UTR must be 12 digits." : "";
  const valid = amt >= LIMITS.minDeposit && utr.length === 12;

  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);

  const [submitted, setSubmitted] = useState(false);
  const [submittedAmount, setSubmittedAmount] = useState("");
  const [submittedUtr, setSubmittedUtr] = useState("");

  const [transactions, setTransactions] = useState<
    TransactionsResponse['results']['transactions'] | undefined
  >([]);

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


  // handle success data
  useEffect(() => {
    if (getQRSuccessData) {
      const data = getQRSuccessData?.qr || [];
      setQR(data)
      dispatch(clearGetQRAction())
    }
  }, [getQRSuccessData, dispatch])

  useEffect(() => {
    if (transactionsSuccessData) {
      const data = transactionsSuccessData?.results?.transactions || [];
      setTransactions(data)
      dispatch(clearTransactionsAction())
    }
  }, [transactionsSuccessData, dispatch])

  useEffect(() => {
    dispatch(getQRAction())
  }, [dispatch])

  useEffect(() => {
    dispatch(transactionsAction({ endPoint: `${TRANSACTIONS}?type=deposit` }))
  }, [dispatch])

  // Handle successful deposit request
  useEffect(() => {
    if (makeDepositSuccessData) {
      setSubmittedAmount(amount);
      setSubmittedUtr(utr);

      setSubmitted(true);

      setAmount("");
      setUtr("");
      setFile(null);
      setFilePreview(null);

      dispatch(clearMakeDepositAction());

      dispatch(
        transactionsAction({
          endPoint: `${TRANSACTIONS}?type=deposit`,
        })
      );
    }
  }, [makeDepositSuccessData, amount, utr, dispatch]);

  // Handle deposit errors
  useEffect(() => {
    if (makeDepositError) {
      toast.error(
        makeDepositErrorInfo || "Unable to submit deposit request."
      );
    }
  }, [makeDepositError, makeDepositErrorInfo]);

  useEffect(() => {
    return () => {
      if (filePreview) {
        URL.revokeObjectURL(filePreview);
      }
    };
  }, [filePreview]);

  const retryQR = () => {
    dispatch(clearGetQRAction());
    dispatch(getQRAction());
  };

  const retryTransactions = () => {
    dispatch(clearTransactionsAction());
    dispatch(transactionsAction({
      endPoint: `${TRANSACTIONS}?type=deposit`,
    }));
  };

  const submit = () => {
    if (!valid || makeDepositLoading) return;

    const formData = new FormData();

    formData.append("amount", amount);
    formData.append("utr", utr);

    if (file) {
      formData.append("screenshot", file);
    }

    dispatch(makeDepositAction(formData));
  };

  if (submitted) {
    return (
      <>
        <PageHeader title="Deposit" />
        <div className="flex flex-col items-center px-6 pt-16 text-center">
          <SuccessCheck />
          <h2 className="mt-6 text-xl font-semibold">Request submitted</h2>
          <StatusBadge status="pending" className="mt-3" />
          <p className="mt-4 max-w-xs text-sm text-muted">We&apos;ll credit {inr(Number(submittedAmount), false)} once an admin verifies your payment. This usually takes 15–30 minutes.</p>
          <p className="mt-4 text-xs text-muted">
            UTR Number{" "}
            <span className="font-mono text-foreground">
              {submittedUtr}
            </span>
          </p>
          <Link href="/user/wallet" className="mt-8 w-full"><Button className="w-full">Back to wallet</Button></Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Deposit" />
      <div className="space-y-5 px-4 pt-4">
        <Card className="p-5 text-center">
          <h2 className="font-semibold">Scan &amp; pay using any UPI app</h2>
          <div className="mx-auto mt-4 flex h-56 w-56 items-center justify-center rounded-2xl border border-border bg-white p-3">
            {getQRLoading ? (
              <Skeleton className="h-48 w-48 rounded-lg" />
            ) : getQRError ? (
              <ErrorState
                size="sm"
                description={getQRErrorInfo || "Unable to load payment QR."}
                onRetry={retryQR}
                retrying={getQRLoading}
              />
            ) : qr?.qr_image ? (
              <img
                src={qr.qr_image}
                alt="UPI payment QR code"
                className="h-48 w-48"
              />
            ) : (
              <EmptyState
                icon={<ImagePlus className="h-7 w-7" />}
                title="QR unavailable"
                hint="The payment QR code is currently unavailable."
              />
            )}
          </div>
          <button
            onClick={() => {
              if (!qr?.upi_id) {
                toast.error("UPI ID is not available.");
                return;
              }

              navigator.clipboard.writeText(qr.upi_id);
              toast.success("UPI ID copied");
            }}
            className="mx-auto mt-4 flex items-center gap-2 rounded-full bg-elevated px-4 py-2 text-sm"
          >
            <span className="font-mono">
              {qr?.upi_id}
            </span>
            <Copy className="h-4 w-4 text-muted" />
          </button>
          <p className="mt-3 text-xs text-muted">Google Pay · PhonePe · Paytm · BHIM</p>
        </Card>

        <Card className="space-y-4 p-5">
          <h2 className="font-semibold">Then submit your payment details</h2>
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
                  placeholder="10"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 6))}
                />
              </div>
            </Field>
            <div className="mt-2 flex gap-2">
              {[500, 1000, 2000, 5000].map((v) => (
                <button key={v} onClick={() => setAmount(String(v))} className="rounded-full border border-border px-3 py-1 text-xs font-medium tabular-nums hover:bg-elevated">{v.toLocaleString("en-IN")}</button>
              ))}
            </div>
          </div>

          <Field label="UTR number" helper="Find it in your UPI app under transaction details." error={utrErr}>
            <Input className="font-mono tracking-wide" inputMode="numeric" placeholder="12-digit UTR" value={utr} onChange={(e) => setUtr(e.target.value.replace(/\D/g, "").slice(0, 12))} />
          </Field>

          <div>
            <span className="text-sm font-medium">Screenshot <span className="font-normal text-muted">(optional)</span></span>

            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const selectedFile = e.target.files?.[0];

                if (selectedFile) {
                  if (!selectedFile.type.startsWith("image/")) {
                    toast.error("Please select a valid image.");
                    return;
                  }

                  if (selectedFile.size > 5 * 1024 * 1024) {
                    toast.error("Image size must be less than 5 MB.");
                    return;
                  }

                  setFile(selectedFile);
                  setFilePreview(URL.createObjectURL(selectedFile));
                }

                e.target.value = "";
              }}
            />

            {file && filePreview ? (
              <div className="mt-1.5 flex items-center gap-3 rounded-xl border border-border bg-elevated p-2">
                <img
                  src={filePreview}
                  alt="Payment screenshot preview"
                  className="h-14 w-14 rounded-lg object-cover"
                />

                <span className="min-w-0 flex-1 truncate text-sm">
                  {file.name}
                </span>

                <button
                  aria-label="Remove screenshot"
                  onClick={() => {
                    setFile(null);
                    setFilePreview(null);
                  }}
                  className="rounded-full p-2 text-muted hover:bg-surface"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button onClick={() => inputRef.current?.click()} className={cn("mt-1.5 flex w-full flex-col items-center gap-1 rounded-xl border-2 border-dashed border-border py-6 text-sm text-muted hover:bg-elevated")}>
                <ImagePlus className="h-6 w-6" />Upload payment screenshot
              </button>
            )}


          </div>
        </Card>

        <div className="flex gap-3 rounded-xl bg-info/10 p-3 text-sm text-info">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Amount will be credited after admin verification. Usually within 15–30 minutes.</p>
        </div>

        <Button
          className="w-full"
          disabled={!valid || makeDepositLoading}
          loading={makeDepositLoading}
          onClick={submit}
        >
          Submit request
        </Button>

        {(transactionsLoading || (transactions?.length ?? 0) > 0) && (
          <section className="pb-4">
            <h2 className="mb-2 text-[17px] font-semibold">
              Recent deposit requests
            </h2>

            {transactionsLoading ? (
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
            ) : transactionsError ? (
              <ErrorState
                description={
                  transactionsErrorInfo || "Unable to load deposit history."
                }
                onRetry={retryTransactions}
                retrying={transactionsLoading}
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
                  <div key={d.id} className="flex items-center justify-between py-3">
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
        )}
      </div>
    </>
  );
}
