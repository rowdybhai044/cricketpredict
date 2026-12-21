"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Clock, Landmark, Smartphone, Wallet } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { LIMITS } from "@/constants";
import { cn, inr } from "@/lib/utils";
import { clearMakeWithdrawAction, makeWithdrawAction } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { SuccessCheck } from "@/components/ui/success-check";
import { PageHeader } from "@/components/user/page-header";
import { WithdrawConfirmationModal } from "@/components/user/withdraw-confirmation-modal";

type Method = "upi" | "bank";
type Submitted = { amount: number; method: Method; dest: string };

const QUICK = [500, 1000, 2000, 5000];

const toMessage = (info: unknown, fallback: string) =>
  typeof info === "string" && info ? info : fallback;

function WithdrawSubmitted({ info }: { info: Submitted }) {
  return (
    <>
      <PageHeader title="Withdraw" />

      <div className="flex flex-col items-center px-4 pt-10 text-center">
        <SuccessCheck />

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex flex-col items-center"
        >
          <h2 className="mt-6 text-xl font-semibold">Withdrawal requested</h2>
          <StatusBadge status="pending" className="mt-3" />
          <p className="mt-4 max-w-xs text-sm text-muted">
            We&apos;ll send{" "}
            <b className="tabular-nums text-foreground">{inr(info.amount, false)}</b> after
            review. This can take up to 24 hours.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mt-6 w-full"
        >
          <Card className="space-y-3 p-4 text-left text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted">Amount</span>
              <span className="font-semibold tabular-nums">{inr(info.amount, false)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">Method</span>
              <span className="font-medium">{info.method === "upi" ? "UPI" : "Bank transfer"}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">Sent to</span>
              <span className="min-w-0 break-all text-right font-mono text-xs">{info.dest}</span>
            </div>
          </Card>
        </motion.div>

        <div className="mt-6 w-full space-y-2">
          <Link href="/user/wallet" className="block">
            <Button className="w-full">Back to wallet</Button>
          </Link>
          <Link href="/user/wallet/transactions" className="block">
            <Button variant="ghost" className="w-full">
              View transactions
            </Button>
          </Link>
        </div>
      </div>
    </>
  );
}

export default function Withdraw() {
  const dispatch = useAppDispatch();

  const [wallet, setWallet] = useState<number | null>(null);

  const {
    loading: withdrawLoading,
    successData: withdrawSuccessData,
    error: withdrawError,
    errorInfo: withdrawErrorInfo,
  } = useAppSelector((state) => state.makeWithdrawReducer);

  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<Method>("upi");
  const [upi, setUpi] = useState("");
  const [bank, setBank] = useState("");
  const [acc, setAcc] = useState("");
  const [acc2, setAcc2] = useState("");
  const [accountHolder, setAccountHolder] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [submitted, setSubmitted] = useState<Submitted | null>(null);
  const [pending, setPending] = useState<Submitted | null>(null);

  // balance lives in localStorage; follow updates from other tabs/pages
  useEffect(() => {
    const read = () => setWallet(Number(localStorage.getItem("wallet")) || 0);
    read();
    window.addEventListener("walletUpdated", read);
    return () => window.removeEventListener("walletUpdated", read);
  }, []);

  // a stale result from an earlier visit must never fire here
  useEffect(() => {
    dispatch(clearMakeWithdrawAction());
    return () => {
      dispatch(clearMakeWithdrawAction());
    };
  }, [dispatch]);

  const balance = wallet ?? 0;
  const amt = Number(amount) || 0;
  const canWithdraw = balance >= LIMITS.minWithdraw;

  const amtErr = !amount
    ? ""
    : amt < LIMITS.minWithdraw
      ? `Minimum withdrawal is ${inr(LIMITS.minWithdraw, false)}.`
      : amt > balance
        ? "Amount exceeds your balance."
        : "";

  const upiOk = /^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upi);
  const ifscOk = /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc);

  const bankOk =
    accountHolder.trim().length > 2 &&
    bank.trim().length > 2 &&
    /^\d{9,18}$/.test(acc) &&
    acc === acc2 &&
    ifscOk;

  const valid =
    wallet !== null &&
    amt >= LIMITS.minWithdraw &&
    amt <= balance &&
    (method === "upi" ? upiOk : bankOk);

  const hint = !valid
    ? !amt
      ? "Enter the amount to withdraw"
      : amtErr || (method === "upi" ? "Enter a valid UPI ID" : "Complete your bank details")
    : "";

  const submit = () => {
    if (!valid || withdrawLoading) return;

    // captured now so the success screen never depends on live form state
    setPending({
      amount: amt,
      method,
      dest: method === "upi" ? upi : `${bank.trim()} · ••••${acc.slice(-4)}`,
    });

    dispatch(
      makeWithdrawAction({
        amount: amt.toFixed(2),
        method,
        ...(method === "upi"
          ? { upi_id: upi }
          : {
            account_holder_name: accountHolder.trim(),
            bank_name: bank.trim(),
            account_number: acc,
            confirm_account_number: acc2,
            ifsc_code: ifsc,
          }),
      })
    );
  };

  useEffect(() => {
    if (!withdrawSuccessData) return;

    toast.success(withdrawSuccessData.message || "Withdrawal request submitted.");

    // prefer the backend balance, fall back to local arithmetic
    const fromServer = Number(withdrawSuccessData.new_balance);
    const next = Number.isFinite(fromServer)
      ? fromServer
      : Math.max((wallet ?? 0) - (pending?.amount ?? 0), 0);

    setWallet(next);
    localStorage.setItem("wallet", String(next));
    window.dispatchEvent(new Event("walletUpdated"));

    setSubmitted(pending);
    setConfirm(false);
    setAmount("");
    setUpi("");
    setAccountHolder("");
    setBank("");
    setAcc("");
    setAcc2("");
    setIfsc("");

    dispatch(clearMakeWithdrawAction());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [withdrawSuccessData, dispatch]);

  useEffect(() => {
    if (!withdrawError) return;

    toast.error(toMessage(withdrawErrorInfo, "Unable to submit withdrawal request."));
    setConfirm(false);
    dispatch(clearMakeWithdrawAction());
  }, [withdrawError, withdrawErrorInfo, dispatch]);

  if (submitted) return <WithdrawSubmitted info={submitted} />;

  const maxAmount = Math.min(Math.floor(balance), 999_999);

  return (
    <>
      <PageHeader title="Withdraw" />

      <div className="space-y-5 px-4 pb-8 pt-4">
        {/* Balance */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="flex items-center justify-between gap-3 bg-gradient-to-br from-primary/10 to-transparent p-4">
            <span className="inline-flex items-center gap-2 text-sm text-muted">
              <Wallet className="h-4 w-4" />
              Withdrawable balance
            </span>
            <span className="text-xl font-bold tabular-nums text-accent">
              {wallet === null ? "—" : inr(wallet)}
            </span>
          </Card>
        </motion.div>

        {wallet !== null && !canWithdraw && (
          <div role="status" className="flex items-start gap-3 rounded-2xl bg-warning/10 p-3 text-sm text-warning">
            <Clock className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              You need at least {inr(LIMITS.minWithdraw, false)} to withdraw.{" "}
              <Link href="/user/wallet/deposit" className="font-semibold underline">
                Add money
              </Link>
            </p>
          </div>
        )}

        <div className="space-y-5">
          <div>
            <Field
              label="Amount"
              helper={`Minimum withdrawal ${inr(LIMITS.minWithdraw, false)}`}
              error={amtErr}
            >
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted">₹</span>
                <Input
                  className="pl-8 tabular-nums"
                  inputMode="numeric"
                  placeholder="0"
                  value={amount}
                  disabled={withdrawLoading || !canWithdraw}
                  onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 6))}
                />
              </div>
            </Field>

            <div className="mt-2 flex flex-wrap gap-2">
              {QUICK.map((v) => (
                <button
                  key={v}
                  type="button"
                  disabled={v > balance || withdrawLoading}
                  onClick={() => setAmount(String(v))}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium tabular-nums transition-all active:scale-95 disabled:opacity-40",
                    amount === String(v)
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:bg-elevated"
                  )}
                >
                  ₹{v.toLocaleString("en-IN")}
                </button>
              ))}
              <button
                type="button"
                disabled={!canWithdraw || withdrawLoading}
                onClick={() => setAmount(String(maxAmount))}
                className="rounded-full border border-primary/50 px-3 py-1 text-xs font-semibold text-primary transition-all active:scale-95 disabled:opacity-40"
              >
                Max
              </button>
            </div>
          </div>

          <div>
            <span className="text-sm font-medium">Method</span>

            <div className="mt-1.5 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Method">
              {(
                [
                  ["upi", "UPI", Smartphone],
                  ["bank", "Bank transfer", Landmark],
                ] as const
              ).map(([v, label, Icon]) => {
                const on = method === v;
                return (
                  <motion.button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    whileTap={{ scale: 0.97 }}
                    disabled={withdrawLoading}
                    onClick={() => setMethod(v)}
                    className={cn(
                      "flex items-center gap-2 rounded-2xl border-2 p-3.5 text-sm font-medium transition-all duration-200",
                      on
                        ? "border-primary bg-primary/10 text-primary shadow-sm shadow-primary/10"
                        : "border-border hover:border-primary/40"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {label}
                  </motion.button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={method}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="space-y-4"
            >
              {method === "upi" ? (
                <Field
                  label="UPI ID"
                  helper="Example: name@bank"
                  error={upi.length > 3 && !upiOk ? "Enter a valid UPI ID." : undefined}
                >
                  <Input
                    autoCapitalize="none"
                    placeholder="name@bank"
                    value={upi}
                    disabled={withdrawLoading}
                    onChange={(e) => setUpi(e.target.value.trim())}
                  />
                </Field>
              ) : (
                <>
                  <Field
                    label="Account holder name"
                    error={
                      accountHolder && accountHolder.trim().length < 3
                        ? "Enter the full name on the account."
                        : undefined
                    }
                  >
                    <Input
                      placeholder="Enter account holder name"
                      value={accountHolder}
                      disabled={withdrawLoading}
                      onChange={(e) => setAccountHolder(e.target.value)}
                    />
                  </Field>

                  <Field label="Bank name">
                    <Input
                      placeholder="e.g. State Bank of India"
                      value={bank}
                      disabled={withdrawLoading}
                      onChange={(e) => setBank(e.target.value)}
                    />
                  </Field>

                  <Field label="Account number" helper="9–18 digits">
                    <Input
                      className="font-mono"
                      inputMode="numeric"
                      value={acc}
                      disabled={withdrawLoading}
                      onChange={(e) => setAcc(e.target.value.replace(/\D/g, "").slice(0, 18))}
                    />
                  </Field>

                  <Field
                    label="Confirm account number"
                    error={acc2 && acc !== acc2 ? "Account numbers don't match." : undefined}
                  >
                    <Input
                      className="font-mono"
                      inputMode="numeric"
                      value={acc2}
                      disabled={withdrawLoading}
                      onChange={(e) => setAcc2(e.target.value.replace(/\D/g, "").slice(0, 18))}
                    />
                  </Field>

                  <Field
                    label="IFSC code"
                    helper="11 characters, e.g. SBIN0001234"
                    error={ifsc.length === 11 && !ifscOk ? "Enter a valid IFSC code." : undefined}
                  >
                    <Input
                      className="font-mono uppercase"
                      maxLength={11}
                      value={ifsc}
                      disabled={withdrawLoading}
                      onChange={(e) =>
                        setIfsc(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))
                      }
                    />
                  </Field>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          <Card className="space-y-2.5 p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Amount</span>
              <span className="tabular-nums">{inr(amt, false)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Method</span>
              <span>{method === "upi" ? "UPI" : "Bank transfer"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Balance after</span>
              <span className="tabular-nums">{inr(Math.max(balance - amt, 0), false)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Processing time</span>
              <span>Up to 24 hrs</span>
            </div>
          </Card>
        </div>

        <div>
          <Button
            className="w-full"
            disabled={!valid || withdrawLoading}
            onClick={() => setConfirm(true)}
          >
            Review withdrawal
          </Button>
          {hint && <p className="mt-2 text-center text-xs text-muted">{hint}</p>}
        </div>
      </div>

      <WithdrawConfirmationModal
        open={confirm}
        loading={withdrawLoading}
        amount={amt}
        method={method}
        upi={upi}
        bank={bank}
        accountHolder={accountHolder.trim()}
        accountNumber={acc}
        ifsc={ifsc}
        balance={balance}
        onClose={() => setConfirm(false)}
        onConfirm={submit}
      />
    </>
  );
}