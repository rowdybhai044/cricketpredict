"use client";

import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { inr } from "@/lib/utils";

interface Props {
  open: boolean;
  loading: boolean;
  amount: number;
  method: "upi" | "bank";
  upi: string;
  bank: string;
  accountHolder?: string;
  accountNumber?: string;
  ifsc?: string;
  /** Wallet balance before this withdrawal. */
  balance?: number;
  onClose: () => void;
  onConfirm: () => void;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="shrink-0 text-muted">{label}</span>
      <span className="min-w-0 break-words text-right font-medium">{children}</span>
    </div>
  );
}

export function WithdrawConfirmationModal({
  open,
  loading,
  amount,
  method,
  upi,
  bank,
  accountHolder,
  accountNumber,
  ifsc,
  balance,
  onClose,
  onConfirm,
}: Props) {
  return (
    <Modal
      open={open}
      onClose={() => {
        if (!loading) onClose();
      }}
      title="Confirm withdrawal"
      description="Please check the details before you confirm."
      footer={
        <>
          <Button variant="outline" className="flex-1" disabled={loading} onClick={onClose}>
            Cancel
          </Button>
          <Button className="flex-1" loading={loading} disabled={loading} onClick={onConfirm}>
            {loading ? "Submitting…" : `Withdraw ${inr(amount, false)}`}
          </Button>
        </>
      }
    >
      <div className="space-y-4 pb-1 text-sm">
        <div className="rounded-2xl bg-gradient-to-b from-primary/10 to-transparent p-4 text-center ring-1 ring-primary/15">
          <p className="text-xs text-muted">You are withdrawing</p>
          <p className="mt-1 text-3xl font-bold tabular-nums">{inr(amount, false)}</p>
        </div>

        <div className="space-y-3 rounded-2xl bg-elevated p-4">
          <Row label="Method">{method === "upi" ? "UPI" : "Bank transfer"}</Row>

          {method === "upi" ? (
            <Row label="UPI ID">
              <span className="font-mono">{upi}</span>
            </Row>
          ) : (
            <>
              {accountHolder && <Row label="Account holder">{accountHolder}</Row>}
              <Row label="Bank">{bank}</Row>
              {accountNumber && (
                <Row label="Account no.">
                  <span className="font-mono">••••{accountNumber.slice(-4)}</span>
                </Row>
              )}
              {ifsc && (
                <Row label="IFSC">
                  <span className="font-mono">{ifsc}</span>
                </Row>
              )}
            </>
          )}

          {balance !== undefined && (
            <>
              <div className="h-px bg-border" />
              <Row label="Balance after">
                <span className="tabular-nums">{inr(Math.max(balance - amount, 0), false)}</span>
              </Row>
            </>
          )}
        </div>

        <p className="flex items-start gap-2 rounded-xl bg-warning/10 p-3 text-xs text-warning">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          The amount is deducted now and returned to your wallet if the request is rejected.
          Payment details can&apos;t be edited after you confirm.
        </p>
      </div>
    </Modal>
  );
}