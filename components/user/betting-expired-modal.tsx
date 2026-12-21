"use client";

import { motion } from "framer-motion";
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
      title="Betting time finished"
      footer={
        <Button className="w-full" onClick={onClose}>
          Explore more matches
        </Button>
      }
    >
      <div className="flex flex-col items-center py-5 text-center" role="alert">
        <div className="relative mb-4">
          <span
            aria-hidden="true"
            className="absolute -inset-3 animate-pulse rounded-full bg-warning/10 motion-reduce:animate-none"
          />
          <motion.div
            initial={{ scale: 0.6, rotate: -20, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="relative flex size-16 items-center justify-center rounded-full bg-warning/15 text-warning ring-1 ring-warning/30"
          >
            <Clock className="h-8 w-8" />
          </motion.div>
        </div>

        <p className="max-w-xs text-sm leading-relaxed text-muted">
          The betting window for this match has closed. Your wallet hasn&apos;t been charged. Explore
          other matches to place your next bet.
        </p>
      </div>
    </Modal>
  );
}