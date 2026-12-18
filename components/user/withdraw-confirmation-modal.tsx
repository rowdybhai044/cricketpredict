"use client";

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
  onClose: () => void;
  onConfirm: () => void;
}

export function WithdrawConfirmationModal({
  open,
  loading,
  amount,
  method,
  upi,
  bank,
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
      description={`${inr(amount, false)} will be sent to your ${method === "upi" ? upi : `${bank} account`
        } after review.`}
      footer={
        <>
          <Button
            variant="outline"
            className="flex-1"
            disabled={loading}
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button
            className="flex-1"
            loading={loading}
            disabled={loading}
            onClick={onConfirm}
          >
            Confirm
          </Button>
        </>
      }
    >
      <span />
    </Modal>
  );
}