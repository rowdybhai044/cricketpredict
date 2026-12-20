
"use client";

import { useEffect, useState } from "react";
import { ImagePlus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

export type TeamForm = {
  id?: number;
  name: string;
  short_name: string;
  league: string;
  image: File | null;
  existingImage: string | null;
  is_active: boolean;
};

interface TeamFormModalProps {
  form: TeamForm | null;
  saving: boolean;
  onClose: () => void;
  onChange: (data: Partial<TeamForm>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

const LEAGUES = [
  { value: "IPL", label: "Indian Premier League" },
  { value: "WPL", label: "Women's Premier League" },
  { value: "BBL", label: "Big Bash League" },
  { value: "SA20", label: "South Africa T20 League" },
  { value: "HUNDRED", label: "The Hundred" },
  { value: "INTERNATIONAL", label: "International" },
  { value: "UNDER_19", label: "Under-19" },
];

export function TeamFormModal({
  form,
  saving,
  onClose,
  onChange,
  onSubmit,
}: TeamFormModalProps) {
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!form) {
      setPreview(null);
      return;
    }

    if (!form.image) {
      setPreview(form.existingImage);
      return;
    }

    const objectUrl = URL.createObjectURL(form.image);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [form?.image, form?.existingImage]);

  if (!form) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-background p-5 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">
              {form.id ? "Edit team" : "Create team"}
            </h2>
            <p className="text-sm text-muted-foreground">
              Manage team details and logo.
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            disabled={saving}
          >
            ✕
          </Button>
        </div>

        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Team name</label>
            <input
              value={form.name}
              onChange={(e) => onChange({ name: e.target.value })}
              placeholder="e.g. Mumbai Indians"
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Short name</label>
            <input
              value={form.short_name}
              onChange={(e) =>
                onChange({ short_name: e.target.value.toUpperCase() })
              }
              placeholder="e.g. MI"
              maxLength={15}
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm uppercase outline-none focus:ring-2 focus:ring-primary/40"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">League</label>
            <select
              value={form.league}
              onChange={(e) => onChange({ league: e.target.value })}
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
              required
            >
              <option value="">Select league</option>
              {LEAGUES.map((league) => (
                <option key={league.value} value={league.value}>
                  {league.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Team image</label>

            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
                {preview ? (
                  <img
                    src={preview}
                    alt="Team preview"
                    className="h-full w-full object-contain p-2"
                  />
                ) : (
                  <ImagePlus className="h-7 w-7 text-muted-foreground" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <input
                  type="file"
                  accept="image/png,image/jpeg,.jpg,.jpeg,.png,.webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;

                    if (
                      file &&
                      !["image/jpeg", "image/png", "image/webp"].includes(file.type)
                    ) {
                      toast.error("Only JPG,PNG and WEBP images are allowed.");
                      e.target.value = "";
                      return;
                    }

                    if (file && file.size > 5 * 1024 * 1024) {
                      toast.error("Image must be smaller than 5 MB.");
                      e.target.value = "";
                      return;
                    }

                    onChange({ image: file });
                  }}
                  className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-2 file:text-sm file:font-medium file:text-primary"
                />

                <p className="mt-2 text-xs text-muted-foreground">
                  JPG or PNG, maximum 5 MB.
                </p>
              </div>
            </div>
          </div>

          {form.id && (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  onChange({ is_active: e.target.checked })
                }
                className="h-4 w-4 accent-primary"
              />
              Active team
            </label>
          )}

          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : form.id
                  ? "Save changes"
                  : "Create team"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
