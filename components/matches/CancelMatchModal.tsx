
"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

type Props = {
  open: boolean;
  step: "confirm" | "refund";
  pendingCount: number;
  cancelLoading: boolean;
  refundLoading: boolean;
  onClose: () => void;
  onStepChange: (step: "confirm" | "refund") => void;
  onCancel: () => void;
  onRefund: () => void;
};

export function CancelMatchModal({
  open,
  step,
  pendingCount,
  cancelLoading,
  refundLoading,
  onClose,
  onStepChange,
  onCancel,
  onRefund,
}: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        step === "refund"
          ? "Pending bets found"
          : "Cancel this match?"
      }
      description={
        step === "refund"
          ? `You need to settle the bets for this match before cancelling. There are ${pendingCount} pending bet(s).`
          : "Are you sure you want to cancel this match?"
      }
      footer={
        step === "confirm" ? (
          <>
            <Button
              variant="outline"
              className="flex-1"
              disabled={cancelLoading}
              onClick={onClose}
            >
              Keep match
            </Button>

            <Button
              variant="dangerSolid"
              className="flex-1"
              loading={cancelLoading}
              disabled={cancelLoading}
              onClick={onCancel}
            >
              Confirm cancellation
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="outline"
              className="flex-1"
              disabled={refundLoading}
              onClick={() => onStepChange("confirm")}
            >
              Back
            </Button>

            <Button
              className="flex-1"
              loading={refundLoading}
              disabled={refundLoading}
              onClick={onRefund}
            >
              Refund Bets
            </Button>
          </>
        )
      }
    >
      {step === "refund" && (
        <div className="space-y-2 rounded-xl border border-border bg-elevated p-4">
          <p className="text-sm font-semibold">
            {pendingCount} pending bets
          </p>

          <p className="text-sm text-muted">
            Refund all pending bets to the respective users'
            wallets using their original stake amounts.
          </p>

          <p className="text-xs text-muted">
            Once refunded, you can cancel this match.
          </p>
        </div>
      )}
    </Modal>
  );
}
