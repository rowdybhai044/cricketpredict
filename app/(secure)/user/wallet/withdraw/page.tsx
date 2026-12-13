
"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Landmark, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { LIMITS } from "@/lib/mock-data";
import { cn, inr } from "@/lib/utils";

import {
  clearMakeWithdrawAction,
  makeWithdrawAction,
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export default function Withdraw() {
  const dispatch = useAppDispatch();

  const [wallet, setWallet] = useState(0);

  const {
    loading: withdrawLoading,
    successData: withdrawSuccessData,
    error: withdrawError,
    errorInfo: withdrawErrorInfo,
  } = useAppSelector((state) => state.makeWithdrawReducer);

  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<"upi" | "bank">("upi");
  const [upi, setUpi] = useState("");
  const [bank, setBank] = useState("");
  const [acc, setAcc] = useState("");
  const [acc2, setAcc2] = useState("");
  const [accountHolder, setAccountHolder] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [confirm, setConfirm] = useState(false);

  // Load wallet balance
  useEffect(() => {
    const storedWallet = Number(localStorage.getItem("wallet") || 0);
    setWallet(storedWallet);
  }, []);

  const balance = wallet;
  const amt = Number(amount) || 0;

  const amtErr =
    amount && amt < LIMITS.minWithdraw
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
    amt >= LIMITS.minWithdraw &&
    amt <= balance &&
    (method === "upi" ? upiOk : bankOk);

  // Submit withdrawal API
  const submit = () => {
    if (!valid || withdrawLoading) return;

    const payload = {
      amount: amt.toFixed(2),
      method,
      ...(method === "upi"
        ? {
          upi_id: upi,
        }
        : {
          account_holder_name: accountHolder.trim(),
          bank_name: bank.trim(),
          account_number: acc,
          confirm_account_number: acc2,
          ifsc_code: ifsc,
        }),
    };

    dispatch(makeWithdrawAction(payload));
  };

  // Handle successful withdrawal
  useEffect(() => {
    if (!withdrawSuccessData) return;

    toast.success(
      withdrawSuccessData.message || "Withdrawal request submitted.",
      {
        description: "Processing time: up to 24 hours.",
      }
    );

    const withdrawnAmount = Number(
      withdrawSuccessData.withdrawal.amount
    );

    setWallet((previousBalance) => {
      const newBalance = Math.max(0, previousBalance - withdrawnAmount);

      localStorage.setItem("wallet", String(newBalance));

      // Notify header that wallet balance has changed
      window.dispatchEvent(new Event("walletUpdated"));

      return newBalance;
    });

    setConfirm(false);
    setAmount("");
    setUpi("");
    setAccountHolder("");
    setBank("");
    setAcc("");
    setAcc2("");
    setIfsc("");

    dispatch(clearMakeWithdrawAction());
  }, [withdrawSuccessData, dispatch]);

  // Handle API errors
  useEffect(() => {
    if (!withdrawError) return;

    toast.error(
      withdrawErrorInfo || "Unable to submit withdrawal request."
    );

    dispatch(clearMakeWithdrawAction());
  }, [withdrawError, withdrawErrorInfo, dispatch]);

  return (
    <>
      <PageHeader title="Withdraw" />

      <div className="space-y-5 px-4 pt-4">
        <Card className="flex items-center justify-between p-4">
          <span className="text-sm text-muted">
            Withdrawable balance
          </span>
          <span className="text-xl font-bold tabular-nums text-accent">
            {inr(wallet)}
          </span>
        </Card>

        <div className="space-y-5">
          <Field
            label="Amount"
            helper={`Minimum withdrawal ${inr(LIMITS.minWithdraw, false)}`}
            error={amtErr}
          >
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted">
                ₹
              </span>
              <Input
                className="pl-8 tabular-nums"
                inputMode="numeric"
                placeholder="0"
                value={amount}
                onChange={(e) =>
                  setAmount(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
              />
            </div>
          </Field>

          <div>
            <span className="text-sm font-medium">Method</span>

            <div className="mt-1.5 grid grid-cols-2 gap-3" role="radiogroup">
              {(
                [
                  ["upi", "UPI", Smartphone],
                  ["bank", "Bank transfer", Landmark],
                ] as const
              ).map(([v, label, Icon]) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={method === v}
                  onClick={() => setMethod(v)}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border-2 p-3.5 text-sm font-medium transition-colors",
                    method === v
                      ? "border-primary bg-primary/10"
                      : "border-border"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {label}
                </button>
              ))}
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
                  error={
                    upi.length > 3 &&
                    !upiOk &&
                    "Enter a valid UPI ID."
                  }
                >
                  <Input
                    autoCapitalize="none"
                    placeholder="name@bank"
                    value={upi}
                    onChange={(e) => setUpi(e.target.value.trim())}
                  />
                </Field>
              ) : (
                <>
                  <Field label="Account holder name">
                    <Input
                      placeholder="Enter account holder name"
                      value={accountHolder}
                      onChange={(e) => setAccountHolder(e.target.value)}
                    />
                  </Field>

                  <Field label="Bank name">
                    <Input
                      placeholder="e.g. State Bank of India"
                      value={bank}
                      onChange={(e) => setBank(e.target.value)}
                    />
                  </Field>

                  <Field label="Account number">
                    <Input
                      className="font-mono"
                      inputMode="numeric"
                      value={acc}
                      onChange={(e) =>
                        setAcc(e.target.value.replace(/\D/g, "").slice(0, 18))
                      }
                    />
                  </Field>

                  <Field
                    label="Confirm account number"
                    error={
                      acc2 &&
                      acc !== acc2 &&
                      "Account numbers don't match."
                    }
                  >
                    <Input
                      className="font-mono"
                      inputMode="numeric"
                      value={acc2}
                      onChange={(e) =>
                        setAcc2(e.target.value.replace(/\D/g, "").slice(0, 18))
                      }
                    />
                  </Field>

                  <Field
                    label="IFSC code"
                    helper="11 characters, e.g. SBIN0001234"
                    error={
                      ifsc.length === 11 &&
                      !ifscOk &&
                      "Enter a valid IFSC code."
                    }
                  >
                    <Input
                      className="font-mono uppercase"
                      maxLength={11}
                      value={ifsc}
                      onChange={(e) =>
                        setIfsc(
                          e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")
                        )
                      }
                    />
                  </Field>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          <Card className="space-y-2 p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Amount</span>
              <span className="tabular-nums">{inr(amt, false)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted">Method</span>
              <span>
                {method === "upi" ? "UPI" : "Bank transfer"}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted">Processing time</span>
              <span>Up to 24 hrs</span>
            </div>
          </Card>
        </div>

        <Button
          className="mb-4 w-full"
          disabled={!valid || withdrawLoading}
          onClick={() => setConfirm(true)}
        >
          Submit withdrawal request
        </Button>
      </div>

      <Modal
        open={confirm}
        onClose={() => {
          if (!withdrawLoading) setConfirm(false);
        }}
        title="Confirm withdrawal"
        description={`${inr(amt, false)} will be sent to your ${method === "upi" ? upi : `${bank} account`
          } after review.`}
        footer={
          <>
            <Button
              variant="outline"
              className="flex-1"
              disabled={withdrawLoading}
              onClick={() => setConfirm(false)}
            >
              Cancel
            </Button>

            <Button
              className="flex-1"
              loading={withdrawLoading}
              disabled={withdrawLoading}
              onClick={submit}
            >
              Confirm
            </Button>
          </>
        }
      >
        <span />
      </Modal>
    </>
  );
}
