
"use client";

import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { TeamData } from "@/types/matches/responses";
import type { MatchForm } from "./types";

type Props = {
  form: MatchForm | null;
  errors: Record<string, string>;
  saving: boolean;
  teams: TeamData[];
  teamsLoading: boolean;
  onClose: () => void;
  onChange: (values: Partial<MatchForm>) => void;
  onSubmit: () => void;
};

export function MatchFormModal({
  form,
  errors,
  saving,
  teams,
  teamsLoading,
  onClose,
  onChange,
  onSubmit,
}: Props) {
  const selectedTeamA = teams.find(
    (team) => String(team.id) === form?.teamAId
  );

  const selectedTeamB = teams.find(
    (team) => String(team.id) === form?.teamBId
  );

  const renderTeamSelect = (
    label: string,
    value: string,
    error: string | undefined,
    excludeId: string,
    onSelect: (value: string) => void,
    selectedTeam?: TeamData
  ) => (
    <Field label={label} error={error}>
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
          {selectedTeam?.image ? (
            <Image
              src={selectedTeam.image}
              alt={selectedTeam.name}
              width={44}
              height={44}
              unoptimized
              className="h-full w-full object-contain p-1"
            />
          ) : (
            <span className="text-xs font-semibold text-muted-foreground">
              {selectedTeam?.short_name || "TEAM"}
            </span>
          )}
        </div>

        <select
          value={value}
          disabled={teamsLoading || saving}
          onChange={(e) => onSelect(e.target.value)}
          className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary disabled:opacity-50"
        >
          <option value="">
            {teamsLoading ? "Loading teams..." : "Select team"}
          </option>

          {teams
            .filter((team) => String(team.id) !== excludeId)
            .map((team) => (
              <option key={team.id} value={String(team.id)}>
                {team.name} ({team.short_name})
              </option>
            ))}
        </select>
      </div>
    </Field>
  );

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
            disabled={saving || teamsLoading || teams.length === 0}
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

          {renderTeamSelect(
            "Team A",
            form.teamAId,
            errors.teamAId,
            form.teamBId,
            (value) => onChange({ teamAId: value }),
            selectedTeamA
          )}

          {renderTeamSelect(
            "Team B",
            form.teamBId,
            errors.teamBId,
            form.teamAId,
            (value) => onChange({ teamBId: value }),
            selectedTeamB
          )}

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
                placeholder="Indian Premier League"
              />
            </Field>

            <Field label="Format" error={errors.format}>
              <Input
                value={form.format}
                onChange={(e) => onChange({ format: e.target.value })}
                placeholder="T20"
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
