
"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import type { Match, Winner } from "./types";

type Props = {
  match: Match | null;
  winner: Winner;
  loading: boolean;
  onClose: () => void;
  onWinnerChange: (winner: Winner) => void;
  onSubmit: () => void;
};

export function SetWinnerModal({
  match,
  winner,
  loading,
  onClose,
  onWinnerChange,
  onSubmit,
}: Props) {
  return (
    <Modal
      open={!!match}
      onClose={onClose}
      title="Set winner"
      description="Choose the winning option. This will settle all pending bets."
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
            onClick={onSubmit}
          >
            Confirm winner
          </Button>
        </>
      }
    >
      {match && (
        <div className="space-y-2" role="radiogroup">
          {([
            ["option_a", match.option_a],
            ["option_b", match.option_b],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={winner === value}
              onClick={() => onWinnerChange(value)}
              className={cn(
                "flex w-full items-center justify-between rounded-xl border-2 p-3.5 text-left text-sm font-medium",
                winner === value
                  ? "border-primary bg-primary/10"
                  : "border-border"
              )}
            >
              {label}

              <span
                className={cn(
                  "h-4 w-4 rounded-full border-2",
                  winner === value
                    ? "border-primary bg-primary"
                    : "border-border"
                )}
              />
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}
