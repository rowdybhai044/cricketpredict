"use client";

import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { SuccessCheck } from "@/components/ui/success-check";
import { inr } from "@/lib/utils";
import { GetMatchByIDResponse } from "@/types/matches/responses";

interface Props {
  open: boolean;
  done: boolean;
  loading: boolean;
  match: GetMatchByIDResponse["data"];
  pick: "A" | "B" | null;
  stake: number;
  odds: number;
  payout: number;
  /** Wallet balance before this bet; used to show the balance afterwards. */
  balance?: number;
  getOptionLabel: (option: "A" | "B") => string;
  onClose: () => void;
  onConfirm: () => void;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted">{label}</span>
      <span className="text-right font-medium">{children}</span>
    </div>
  );
}

export function BetConfirmationModal({
  open,
  done,
  loading,
  match,
  pick,
  stake,
  odds,
  payout,
  balance,
  getOptionLabel,
  onClose,
  onConfirm,
}: Props) {
  const profit = Math.max(payout - stake, 0);

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!done && !loading) onClose();
      }}
      variant="drawer"
      title={done ? undefined : "Review your bet"}
      footer={
        !done && (
          <>
            <Button variant="outline" className="flex-1" disabled={loading} onClick={onClose}>
              Edit
            </Button>

            <Button className="flex-1" disabled={loading} loading={loading} onClick={onConfirm}>
              {loading ? "Placing…" : `Place bet · ${inr(stake, false)}`}
            </Button>
          </>
        )
      }
    >
      {done ? (
        <div className="flex flex-col items-center py-8 text-center" role="status">
          <SuccessCheck />
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mt-4 text-lg font-semibold"
          >
            Bet placed
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="mt-1 text-sm text-muted"
          >
            {inr(stake, false)} on {pick ? getOptionLabel(pick) : "your pick"}. Taking you to My Bets…
          </motion.p>
        </div>
      ) : (
        <div className="space-y-4 pb-2 text-sm">
          <div className="rounded-2xl bg-gradient-to-b from-primary/10 to-transparent p-4 text-center ring-1 ring-primary/15">
            <p className="text-xs text-muted">
              {match.team_a_code} vs {match.team_b_code}
            </p>
            <p className="mt-1 text-lg font-bold">{pick ? getOptionLabel(pick) : "—"}</p>
            <p className="mt-0.5 text-xs text-muted">Your pick</p>
          </div>

          <div className="space-y-3 rounded-2xl bg-elevated p-4">
            <Row label="Stake">
              <span className="tabular-nums">{inr(stake, false)}</span>
            </Row>
            <Row label="Odds">
              <span className="tabular-nums text-accent">{odds.toFixed(2)}x</span>
            </Row>
            {balance !== undefined && (
              <Row label="Balance after bet">
                <span className="tabular-nums">{inr(Math.max(balance - stake, 0), false)}</span>
              </Row>
            )}

            <div className="h-px bg-border" />

            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold">Potential win</span>
              <span className="text-xl font-bold tabular-nums text-accent">{inr(payout)}</span>
            </div>
            <p className="text-right text-xs text-muted">
              Profit <span className="tabular-nums">{inr(profit)}</span>
            </p>
          </div>

          <p className="flex items-start gap-2 rounded-xl bg-warning/10 p-3 text-xs text-warning">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Bets can&apos;t be cancelled after confirmation.
          </p>
        </div>
      )}
    </Modal>
  );
}