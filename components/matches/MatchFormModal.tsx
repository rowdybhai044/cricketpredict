
"use client";

import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { MatchForm } from "./types";

type Props = {
  form: MatchForm | null;
  errors: Record<string, string>;
  saving: boolean;
  onClose: () => void;
  onChange: (values: Partial<MatchForm>) => void;
  onSubmit: () => void;
};

export function MatchFormModal({
  form,
  errors,
  saving,
  onClose,
  onChange,
  onSubmit,
}: Props) {
  return (
    <Modal
      open={!!form}
      onClose={onClose}
      variant="sheet"
      title={form?.id ? "Edit match" : "Create match"}
      footer={
        <>
          <Button
            variant="outline"
            className="flex-1"
            disabled={saving}
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button
            className="flex-1"
            loading={saving}
            disabled={saving}
            onClick={onSubmit}
          >
            {form?.id ? "Update match" : "Create match"}
          </Button>
        </>
      }
    >
      {form && (
        <div className="space-y-4 pb-2">
          <Field label="Match title">
            <Input
              value={form.title}
              onChange={(e) => onChange({ title: e.target.value })}
              placeholder="India vs Australia"
            />
          </Field>

          <div className="grid grid-cols-[1fr_88px] gap-3">
            <Field label="Team A" error={errors.aName}>
              <Input
                value={form.aName}
                onChange={(e) => onChange({ aName: e.target.value })}
                placeholder="India"
              />
            </Field>

            <Field label="Code" error={errors.aCode}>
              <Input
                maxLength={4}
                className="uppercase"
                value={form.aCode}
                onChange={(e) => onChange({ aCode: e.target.value })}
                placeholder="IND"
              />
            </Field>
          </div>

          <div className="grid grid-cols-[1fr_88px] gap-3">
            <Field label="Team B" error={errors.bName}>
              <Input
                value={form.bName}
                onChange={(e) => onChange({ bName: e.target.value })}
                placeholder="Australia"
              />
            </Field>

            <Field label="Code" error={errors.bCode}>
              <Input
                maxLength={4}
                className="uppercase"
                value={form.bCode}
                onChange={(e) => onChange({ bCode: e.target.value })}
                placeholder="AUS"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Odds · Team A" error={errors.oddsA}>
              <Input
                type="number"
                step="0.01"
                min="1.01"
                value={form.oddsA}
                onChange={(e) => onChange({ oddsA: e.target.value })}
              />
            </Field>

            <Field label="Odds · Team B" error={errors.oddsB}>
              <Input
                type="number"
                step="0.01"
                min="1.01"
                value={form.oddsB}
                onChange={(e) => onChange({ oddsB: e.target.value })}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="League" error={errors.tournament}>
              <Input
                value={form.tournament}
                onChange={(e) => onChange({ tournament: e.target.value })}
                placeholder="ODI Series"
              />
            </Field>

            <Field label="Format" error={errors.format}>
              <Input
                value={form.format}
                onChange={(e) => onChange({ format: e.target.value })}
                placeholder="ODI"
              />
            </Field>
          </div>

          <Field label="Start date and time" error={errors.startTime}>
            <Input
              type="datetime-local"
              value={form.startTime}
              onChange={(e) => onChange({ startTime: e.target.value })}
            />
          </Field>

          <Field
            label="Bet closing date and time"
            error={errors.betCloseTime}
          >
            <Input
              type="datetime-local"
              value={form.betCloseTime}
              onChange={(e) => onChange({ betCloseTime: e.target.value })}
            />
          </Field>
        </div>
      )}
    </Modal>
  );
}
