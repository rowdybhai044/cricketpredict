"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ImagePlus, Pencil, UploadCloud, Undo2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Skeleton } from "@/components/skeletons/skeleton";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";

export type TeamForm = {
  id?: number;
  name: string;
  short_name: string;
  league: string;
  image: File | null;
  existingImage: string | null;
  is_active: boolean;
};

export const LEAGUES = [
  { value: "IPL", label: "Indian Premier League" },
  { value: "WPL", label: "Women's Premier League" },
  { value: "BBL", label: "Big Bash League" },
  { value: "SA20", label: "South Africa T20 League" },
  { value: "HUNDRED", label: "The Hundred" },
  { value: "INTERNATIONAL", label: "International" },
  { value: "UNDER_19", label: "Under-19" },
];

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024;

interface Props {
  form: TeamForm | null;
  saving: boolean;
  /** True while the team's details are being fetched for editing. */
  loadingDetails?: boolean;
  onClose: () => void;
  onChange: (data: Partial<TeamForm>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

export function TeamFormModal({
  form,
  saving,
  loadingDetails = false,
  onClose,
  onChange,
  onSubmit,
}: Props) {
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [leagueError, setLeagueError] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!form) {
      setPreview(null);
      setLeagueError(false);
      return;
    }

    if (!form.image) {
      setPreview(form.existingImage);
      return;
    }

    const url = URL.createObjectURL(form.image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [form?.image, form?.existingImage, !!form]);

  const pick = (file: File | null | undefined) => {
    if (!file) return;

    if (!ALLOWED.includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed.");
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error("Image must be smaller than 5 MB.");
      return;
    }
    onChange({ image: file });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form) return;

    if (!form.league) {
      setLeagueError(true);
      return;
    }
    onSubmit(e);
  };

  const busy = saving || loadingDetails;
  const isEdit = !!form?.id;

  return (
    <Modal
      open={!!form}
      onClose={() => {
        if (!saving) onClose();
      }}
      variant="sheet"
      title={isEdit ? "Edit team" : "Create team"}
      description="Manage team details and logo."
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            disabled={saving}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="team-form"
            className="flex-1"
            loading={saving}
            disabled={busy}
          >
            {isEdit ? "Save changes" : "Create team"}
          </Button>
        </>
      }
    >
      {form &&
        (loadingDetails ? (
          <div className="space-y-5 pb-2" role="status" aria-busy="true">
            <span className="sr-only">Loading team details</span>
            <Skeleton className="mx-auto size-24 rounded-3xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <div className="flex flex-wrap gap-2">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-8 w-20 rounded-full" />
              ))}
            </div>
          </div>
        ) : (
          <motion.form
            id="team-form"
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-5 pb-2"
          >
            {/* Logo uploader */}
            <div className="flex flex-col items-center gap-3">
              <div
                role="button"
                tabIndex={0}
                aria-label="Upload team logo"
                onClick={() => !busy && fileRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  if (!busy) pick(e.dataTransfer.files?.[0]);
                }}
                className={cn(
                  "group relative flex size-28 cursor-pointer items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed bg-gradient-to-b from-elevated to-surface transition-all duration-200",
                  dragging
                    ? "scale-105 border-primary bg-primary/5"
                    : "border-border hover:border-primary/60"
                )}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {preview ? (
                    <motion.img
                      key={preview}
                      src={preview}
                      alt="Team logo preview"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="h-full w-full object-contain p-3"
                    />
                  ) : (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center gap-1 text-muted"
                    >
                      <UploadCloud className="h-7 w-7 transition-transform group-hover:-translate-y-0.5" />
                      <span className="text-[11px] font-medium">Upload logo</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {preview && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                    <Pencil className="h-5 w-5 text-white" />
                  </span>
                )}
              </div>

              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  pick(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />

              <div className="flex items-center gap-3 text-xs text-muted">
                <span>JPG, PNG or WEBP · max 5 MB</span>
                {form.image && (
                  <button
                    type="button"
                    onClick={() => onChange({ image: null })}
                    className="inline-flex items-center gap-1 font-semibold text-primary"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    Undo
                  </button>
                )}
              </div>
            </div>

            <Field label="Team name">
              <Input
                required
                value={form.name}
                disabled={saving}
                placeholder="e.g. Mumbai Indians"
                onChange={(e) => onChange({ name: e.target.value })}
              />
            </Field>

            <Field label="Short name">
              <Input
                required
                maxLength={15}
                value={form.short_name}
                disabled={saving}
                placeholder="e.g. MI"
                className="uppercase"
                onChange={(e) =>
                  onChange({ short_name: e.target.value.toUpperCase() })
                }
              />
            </Field>

            {/* League chips */}
            <div className="space-y-2">
              <span className="text-sm font-medium">League</span>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="League">
                {LEAGUES.map((l) => {
                  const on = form.league === l.value;
                  return (
                    <button
                      key={l.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      disabled={saving}
                      onClick={() => {
                        onChange({ league: l.value });
                        setLeagueError(false);
                      }}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 disabled:opacity-50",
                        on
                          ? "border-primary bg-primary text-primary-fg shadow-sm"
                          : "border-border bg-elevated text-muted hover:border-primary/50 hover:text-foreground"
                      )}
                    >
                      {on && <Check className="h-3.5 w-3.5" />}
                      {l.label}
                    </button>
                  );
                })}
              </div>
              {leagueError && (
                <p role="alert" className="text-xs text-danger">
                  Please select a league.
                </p>
              )}
            </div>

            {/* Active switch (edit only) */}
            {isEdit && (
              <button
                type="button"
                role="switch"
                aria-checked={form.is_active}
                disabled={saving}
                onClick={() => onChange({ is_active: !form.is_active })}
                className="flex w-full items-center justify-between rounded-2xl border border-border bg-elevated p-3.5 text-left transition-colors hover:border-primary/40"
              >
                <div>
                  <p className="text-sm font-semibold">Active team</p>
                  <p className="text-xs text-muted">
                    Inactive teams can&apos;t be used in new matches.
                  </p>
                </div>
                <span
                  className={cn(
                    "relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200",
                    form.is_active ? "bg-primary" : "bg-border"
                  )}
                >
                  <span
                    className={cn(
                      "absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform duration-200",
                      form.is_active && "translate-x-5"
                    )}
                  />
                </span>
              </button>
            )}
          </motion.form>
        ))}
    </Modal>
  );
}