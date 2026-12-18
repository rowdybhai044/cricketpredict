"use client";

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
  getOptionLabel: (option: "A" | "B") => string;
  onClose: () => void;
  onConfirm: () => void;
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
  getOptionLabel,
  onClose,
  onConfirm,
}: Props) {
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
            <Button
              variant="outline"
              className="flex-1"
              disabled={loading}
              onClick={onClose}
            >
              Edit
            </Button>

            <Button
              className="flex-1"
              disabled={loading}
              loading={loading}
              onClick={onConfirm}
            >
              Place bet
            </Button>
          </>
        )
      }
    >
      {done ? (
        <div className="flex flex-col items-center py-8 text-center">
          <SuccessCheck />
          <p className="mt-4 text-lg font-semibold">Bet placed</p>
          <p className="mt-1 text-sm text-muted">
            Taking you to My Bets…
          </p>
        </div>
      ) : (
        <div className="space-y-3 pb-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">Match</span>
            <span className="font-medium">
              {match.team_a_code} vs {match.team_b_code}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted">Your pick</span>
            <span className="font-medium">
              {pick ? getOptionLabel(pick) : "—"}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted">Stake</span>
            <span className="tabular-nums">{inr(stake, false)}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted">Odds</span>
            <span className="tabular-nums">{odds.toFixed(2)}x</span>
          </div>

          <div className="flex justify-between border-t border-border pt-3">
            <span className="font-medium">Potential win</span>
            <span className="font-bold tabular-nums text-accent">
              {inr(payout)}
            </span>
          </div>

          <p className="rounded-xl bg-warning/10 p-3 text-xs text-warning">
            Bets can&apos;t be cancelled after confirmation.
          </p>
        </div>
      )}
    </Modal>
  );
}