"use client";

import { motion } from "framer-motion";
import { Check, Clock, Wallet } from "lucide-react";
import Link from "next/link";

import { CopyButton } from "@/components/copy-button";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SuccessCheck } from "@/components/ui/success-check";
import { PageHeader } from "@/components/user/page-header";
import { cn, inr } from "@/lib/utils";

interface Props {
  amount: string;
  utr: string;
  /** Shows a "Make another deposit" button when provided. */
  onAnother?: () => void;
}

const STEPS = [
  { label: "Request submitted", hint: "We have your payment details", state: "done", icon: Check },
  { label: "Admin verification", hint: "Usually 15–30 minutes", state: "current", icon: Clock },
  { label: "Wallet credited", hint: "You'll see it in your balance", state: "next", icon: Wallet },
] as const;

export function DepositSubmitted({ amount, utr, onAnother }: Props) {
  const value = Number(amount);

  return (
    <>
      <PageHeader title="Deposit" />

      <div className="flex flex-col items-center px-4 pt-10 text-center">
        <SuccessCheck />

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex flex-col items-center"
        >
          <h2 className="mt-6 text-xl font-semibold">Request submitted</h2>
          <StatusBadge status="pending" className="mt-3" />

          <p className="mt-4 max-w-xs text-sm text-muted">
            {Number.isFinite(value) && value > 0 ? (
              <>
                We&apos;ll credit{" "}
                <b className="tabular-nums text-foreground">{inr(value, false)}</b> once an
                admin verifies your payment.
              </>
            ) : (
              "We'll credit your wallet once an admin verifies your payment."
            )}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mt-6 w-full space-y-3 text-left"
        >
          <Card className="flex items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="text-xs text-muted">UTR number</p>
              <p className="truncate font-mono text-sm font-semibold">{utr}</p>
            </div>
            <CopyButton value={utr} label="UTR copied" />
          </Card>

          <Card className="p-4">
            <ol className="space-y-4">
              {STEPS.map((s, i) => {
                const Icon = s.icon;
                return (
                  <li key={s.label} className="flex items-start gap-3">
                    <span className="relative flex flex-col items-center">
                      <span
                        className={cn(
                          "flex size-8 items-center justify-center rounded-full",
                          s.state === "done" && "bg-primary text-primary-fg",
                          s.state === "current" && "bg-warning/15 text-warning ring-2 ring-warning/30",
                          s.state === "next" && "bg-elevated text-muted"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      {i < STEPS.length - 1 && (
                        <span className="absolute top-8 h-4 w-px bg-border" />
                      )}
                    </span>
                    <div className="pt-0.5">
                      <p className={cn("text-sm font-semibold", s.state === "next" && "text-muted")}>
                        {s.label}
                      </p>
                      <p className="text-xs text-muted">{s.hint}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>
        </motion.div>

        <div className="mt-6 w-full space-y-2">
          <Link href="/user/wallet" className="block">
            <Button className="w-full">Back to wallet</Button>
          </Link>
          {onAnother && (
            <Button variant="ghost" className="w-full" onClick={onAnother}>
              Make another deposit
            </Button>
          )}
        </div>
      </div>
    </>
  );
}