"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, SearchX, Search, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { Skeleton } from "@/components/skeletons/skeleton";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import type { TeamData } from "@/types/matches/responses";
import type { MatchForm } from "./types";

type Props = {
  form: MatchForm | null;
  errors: Record<string, string>;
  saving: boolean;
  /** Current (possibly searched) results. */
  teams: TeamData[];
  /** Every team seen so far, used to display selections. */
  knownTeams: Record<string, TeamData>;
  teamsLoading: boolean;
  /** Must be a stable callback. */
  onSearchTeams: (query: string) => void;
  onClose: () => void;
  onChange: (values: Partial<MatchForm>) => void;
  onSubmit: () => void;
};

/* ------------------------------- helpers ------------------------------- */

function TeamLogo({
  team,
  className,
}: {
  team?: TeamData | null;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-elevated to-surface ring-1 ring-border",
        className
      )}
    >
      {team?.image ? (
        <Image
          src={team.image}
          alt={team.name}
          width={44}
          height={44}
          unoptimized
          className="h-full w-full object-contain p-1.5"
        />
      ) : (
        <span className="text-[11px] font-bold tracking-wide text-muted">
          {team?.short_name || "?"}
        </span>
      )}
    </div>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;

  const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${safe})`, "ig"));

  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark key={i} className="rounded bg-primary/15 px-0.5 text-primary">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
      {children}
    </p>
  );
}

/* ----------------------------- team picker ------------------------------ */

type PickerProps = {
  label: string;
  error?: string;
  selected?: TeamData | null;
  options: TeamData[];
  open: boolean;
  query: string;
  loading: boolean;
  disabled: boolean;
  onToggle: () => void;
  onQueryChange: (value: string) => void;
  onSelect: (team: TeamData | null) => void;
};

function TeamPicker({
  label,
  error,
  selected,
  options,
  open,
  query,
  loading,
  disabled,
  onToggle,
  onQueryChange,
  onSelect,
}: PickerProps) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    setActive(0);
  }, [options, query, open]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const team = options[active];
      if (team) onSelect(team);
    } else if (e.key === "Escape") {
      e.stopPropagation();
      onToggle();
    }
  };

  return (
    <Field label={label} error={error}>
      <div>
        <div className="relative">
          <button
            type="button"
            aria-expanded={open}
            disabled={disabled}
            onClick={onToggle}
            className={cn(
              "flex w-full items-center gap-3 rounded-2xl border bg-elevated p-2.5 pr-16 text-left transition-all duration-200 disabled:opacity-60",
              open
                ? "border-primary ring-2 ring-primary/20"
                : error
                  ? "border-danger/60"
                  : "border-border hover:border-primary/50"
            )}
          >
            <TeamLogo team={selected} />

            <div className="min-w-0 flex-1">
              {selected ? (
                <>
                  <p className="truncate text-sm font-semibold">{selected.name}</p>
                  <p className="text-xs font-medium tracking-wide text-muted">
                    {selected.short_name}
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted">Search and select a team</p>
              )}
            </div>
          </button>

          {selected && !disabled && (
            <button
              type="button"
              aria-label={`Clear ${label}`}
              onClick={() => onSelect(null)}
              className="absolute right-9 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted transition-colors hover:bg-surface hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <ChevronDown
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted transition-transform duration-300",
              open && "rotate-180 text-primary"
            )}
          />
        </div>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-2 rounded-2xl border border-border bg-surface p-2 shadow-lg">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <Input
                    autoFocus
                    className="pl-9"
                    placeholder="Search by team name…"
                    value={query}
                    onChange={(e) => onQueryChange(e.target.value)}
                    onKeyDown={onKeyDown}
                  />
                </div>

                <div
                  role="listbox"
                  aria-label={label}
                  className="mt-2 max-h-56 space-y-1 overflow-y-auto pr-0.5"
                >
                  {loading ? (
                    <div role="status" aria-busy="true" className="space-y-1">
                      <span className="sr-only">Searching teams</span>
                      {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center gap-3 p-2">
                          <Skeleton className="size-10 rounded-xl" />
                          <div className="flex-1 space-y-1.5">
                            <Skeleton className="h-3.5 w-2/3" />
                            <Skeleton className="h-3 w-1/4" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : options.length === 0 ? (
                    <div className="animate-fade-up flex flex-col items-center gap-2 px-4 py-8 text-center">
                      <div className="flex size-11 items-center justify-center rounded-2xl bg-elevated text-muted ring-1 ring-border">
                        <SearchX className="h-5 w-5" />
                      </div>
                      <p className="text-sm font-semibold">No teams found</p>
                      <p className="text-xs text-muted">
                        {query.trim()
                          ? `Nothing matches “${query.trim()}”.`
                          : "No teams available."}
                      </p>
                    </div>
                  ) : (
                    options.map((team, i) => {
                      const isSelected = selected?.id === team.id;
                      return (
                        <button
                          key={team.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onMouseEnter={() => setActive(i)}
                          onClick={() => onSelect(team)}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors",
                            i === active ? "bg-elevated" : "hover:bg-elevated/60",
                            isSelected && "ring-1 ring-primary/40"
                          )}
                        >
                          <TeamLogo team={team} className="size-10" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">
                              <Highlight text={team.name} query={query} />
                            </p>
                            <p className="text-xs text-muted">{team.short_name}</p>
                          </div>
                          {isSelected && <Check className="h-4 w-4 shrink-0 text-primary" />}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Field>
  );
}

/* -------------------------------- modal --------------------------------- */

export function MatchFormModal({
  form,
  errors,
  saving,
  teams,
  knownTeams,
  teamsLoading,
  onSearchTeams,
  onClose,
  onChange,
  onSubmit,
}: Props) {
  const [openField, setOpenField] = useState<"a" | "b" | null>(null);
  const [query, setQuery] = useState("");

  // reset when the form closes
  useEffect(() => {
    if (!form) {
      setOpenField(null);
      setQuery("");
    }
  }, [form]);

  // debounced server-side search while a picker is open
  useEffect(() => {
    if (!openField) return;
    const id = setTimeout(() => onSearchTeams(query), 350);
    return () => clearTimeout(id);
  }, [query, openField, onSearchTeams]);

  const teamA = form?.teamAId ? knownTeams[form.teamAId] : undefined;
  const teamB = form?.teamBId ? knownTeams[form.teamBId] : undefined;

  const toggle = (field: "a" | "b") => {
    setQuery("");
    setOpenField((current) => (current === field ? null : field));
  };

  const optionsFor = (excludeId?: string) =>
    teams.filter((t) => String(t.id) !== excludeId);

  const isEdit = !!form?.id;

  return (
    <Modal
      open={!!form}
      onClose={onClose}
      variant="sheet"
      title={isEdit ? "Edit match" : "Create match"}
      description="Pick two teams, set the odds and schedule."
      footer={
        <>
          <Button variant="outline" className="flex-1" disabled={saving} onClick={onClose}>
            Cancel
          </Button>
          <Button className="flex-1" loading={saving} disabled={saving} onClick={onSubmit}>
            {isEdit ? "Update match" : "Create match"}
          </Button>
        </>
      }
    >
      {form && (
        <div className="space-y-5 pb-2">
          {/* Live matchup preview */}
          <div className="animate-fade-up flex items-center justify-center gap-4 rounded-2xl border border-border bg-gradient-to-b from-primary/10 to-transparent p-4">
            <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              <TeamLogo team={teamA} className="size-14 rounded-2xl" />
              <p className="max-w-full truncate text-xs font-semibold">
                {teamA?.short_name || "Team A"}
              </p>
            </div>

            <span className="flex size-8 items-center justify-center rounded-full border border-border bg-surface text-[10px] font-black text-muted">
              VS
            </span>

            <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              <TeamLogo team={teamB} className="size-14 rounded-2xl" />
              <p className="max-w-full truncate text-xs font-semibold">
                {teamB?.short_name || "Team B"}
              </p>
            </div>
          </div>

          <Field label="Match title">
            <Input
              value={form.title}
              disabled={saving}
              onChange={(e) => onChange({ title: e.target.value })}
              placeholder="Leave blank to auto-generate (A vs B)"
            />
          </Field>

          <div className="animate-fade-up space-y-3 [animation-delay:60ms]">
            <SectionTitle>Teams</SectionTitle>

            <TeamPicker
              label="Team A"
              error={errors.teamAId}
              selected={teamA}
              options={optionsFor(form.teamBId)}
              open={openField === "a"}
              query={query}
              loading={teamsLoading}
              disabled={saving}
              onToggle={() => toggle("a")}
              onQueryChange={setQuery}
              onSelect={(team) => {
                onChange({ teamAId: team ? String(team.id) : "" });
                if (team) setOpenField(null);
              }}
            />

            <TeamPicker
              label="Team B"
              error={errors.teamBId}
              selected={teamB}
              options={optionsFor(form.teamAId)}
              open={openField === "b"}
              query={query}
              loading={teamsLoading}
              disabled={saving}
              onToggle={() => toggle("b")}
              onQueryChange={setQuery}
              onSelect={(team) => {
                onChange({ teamBId: team ? String(team.id) : "" });
                if (team) setOpenField(null);
              }}
            />
          </div>

          <div className="animate-fade-up space-y-3 [animation-delay:100ms]">
            <SectionTitle>Odds</SectionTitle>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Team A" error={errors.oddsA}>
                <Input
                  type="number"
                  step="0.01"
                  min="1.01"
                  value={form.oddsA}
                  disabled={saving}
                  onChange={(e) => onChange({ oddsA: e.target.value })}
                />
              </Field>
              <Field label="Team B" error={errors.oddsB}>
                <Input
                  type="number"
                  step="0.01"
                  min="1.01"
                  value={form.oddsB}
                  disabled={saving}
                  onChange={(e) => onChange({ oddsB: e.target.value })}
                />
              </Field>
            </div>
          </div>

          <div className="animate-fade-up space-y-3 [animation-delay:140ms]">
            <SectionTitle>Details</SectionTitle>
            <div className="grid grid-cols-2 gap-3">
              <Field label="League" error={errors.tournament}>
                <Input
                  value={form.tournament}
                  disabled={saving}
                  onChange={(e) => onChange({ tournament: e.target.value })}
                  placeholder="Indian Premier League"
                />
              </Field>
              <Field label="Format" error={errors.format}>
                <Input
                  value={form.format}
                  disabled={saving}
                  onChange={(e) => onChange({ format: e.target.value })}
                  placeholder="T20"
                />
              </Field>
            </div>
          </div>

          <div className="animate-fade-up space-y-3 [animation-delay:180ms]">
            <SectionTitle>Schedule</SectionTitle>
            <Field label="Start date and time" error={errors.startTime}>
              <Input
                type="datetime-local"
                value={form.startTime}
                disabled={saving}
                onChange={(e) => onChange({ startTime: e.target.value })}
              />
            </Field>
            <Field label="Bet closing date and time" error={errors.betCloseTime}>
              <Input
                type="datetime-local"
                value={form.betCloseTime}
                disabled={saving}
                onChange={(e) => onChange({ betCloseTime: e.target.value })}
              />
            </Field>
          </div>
        </div>
      )}
    </Modal>
  );
}