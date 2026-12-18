"use client";

import { Clock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function BettingExpiredModal({ open, onClose }: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Betting Time Finished"
      footer={
        <Button className="w-full" onClick={onClose}>
          Explore More Matches
        </Button>
      }
    >
      <div className="flex flex-col items-center py-5 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-warning/10">
          <Clock className="h-7 w-7 text-warning" />
        </div>

        <p className="text-sm text-muted">
          The betting time for this match has ended. Explore more matches to
          place your next bet.
        </p>
      </div>
    </Modal>
  );
}