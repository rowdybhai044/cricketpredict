"use client";

import Link from "next/link";

import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SuccessCheck } from "@/components/ui/success-check";
import { PageHeader } from "@/components/user/page-header";
import { inr } from "@/lib/utils";

interface Props {
  amount: string;
  utr: string;
}

export function DepositSubmitted({ amount, utr }: Props) {
  return (
    <>
      <PageHeader title="Deposit" />

      <div className="flex flex-col items-center px-6 pt-16 text-center">
        <SuccessCheck />

        <h2 className="mt-6 text-xl font-semibold">Request submitted</h2>

        <StatusBadge status="pending" className="mt-3" />

        <p className="mt-4 max-w-xs text-sm text-muted">
          We&apos;ll credit {inr(Number(amount), false)} once an admin verifies
          your payment. This usually takes 15–30 minutes.
        </p>

        <p className="mt-4 text-xs text-muted">
          UTR Number{" "}
          <span className="font-mono text-foreground">{utr}</span>
        </p>

        <Link href="/user/wallet" className="mt-8 w-full">
          <Button className="w-full">Back to wallet</Button>
        </Link>
      </div>
    </>
  );
}