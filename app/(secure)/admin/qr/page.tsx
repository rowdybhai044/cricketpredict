"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ImagePlus,
  Plus,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import {
  activateQRAction,
  adminGetQRAction,
  clearActivateQRAction,
  clearAdminGetQRAction,
  clearCreateQRAction,
  clearDeleteQRAction,
  createQRAction,
  deleteQRAction,
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { QRData } from "@/types/matches/responses";

import {
  PageHeader,
  StatTile,
  errMsg,
  itemVariants,
  listVariants,
} from "@/components/admin/shared";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { CopyButton } from "@/components/copy-button";
import { Skeleton } from "@/components/skeletons/skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { cn, formatDateTime } from "@/lib/utils";

const MAX_SIZE = 5 * 1024 * 1024;

function QrSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-busy="true">
      <span className="sr-only">Loading QR codes</span>

      <Card className="flex flex-col items-center gap-5 p-5 sm:flex-row">
        <Skeleton className="size-48 rounded-2xl" />
        <div className="w-full flex-1 space-y-3">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-3 w-1/4" />
        </div>
      </Card>

      <div className="grid gap-3 md:grid-cols-2">
        {[0, 1].map((i) => (
          <Card key={i} className="flex gap-4 p-4">
            <Skeleton className="size-28 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-2/3" />
              <Skeleton className="h-8 w-24 rounded-lg" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function AdminQr() {
  const dispatch = useAppDispatch();
  const fileRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [upiId, setUpiId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [drag, setDrag] = useState(false);
  const [formErrors, setFormErrors] = useState<{ title?: string; file?: string }>({});
  const [fetchError, setFetchError] = useState("");

  const [qrToDelete, setQrToDelete] = useState<QRData | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const {
    loading: listLoading,
    successData: listData,
    error: listError,
    errorInfo: listErrorInfo,
  } = useAppSelector((state) => state.adminGetQRReducer);

  const {
    loading: createLoading,
    successData: createData,
    error: createError,
    errorInfo: createErrorInfo,
  } = useAppSelector((state) => state.createQRReducer);

  const {
    loading: activateLoading,
    successData: activateData,
    error: activateError,
    errorInfo: activateErrorInfo,
  } = useAppSelector((state) => state.activateQRReducer);

  const {
    loading: deleteLoading,
    successData: deleteData,
    error: deleteError,
    errorInfo: deleteErrorInfo,
  } = useAppSelector((state) => state.deleteQRReducer);

  const busy = createLoading || activateLoading || deleteLoading;

  const qrs: QRData[] = useMemo(() => {
    const items = listData?.results ?? [];
    return [...items].sort((a, b) => Number(b.is_active) - Number(a.is_active));
  }, [listData]);

  const activeQR = qrs.find((qr) => qr.is_active);
  const isInitialLoad = listLoading || (!listData && !fetchError);

  const fetchQRs = useCallback(() => {
    setFetchError("");
    dispatch(adminGetQRAction());
  }, [dispatch]);

  useEffect(() => {
    fetchQRs();
    return () => {
      dispatch(clearAdminGetQRAction());
    };
  }, [dispatch, fetchQRs]);

  // preview URL lifecycle
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const clearFile = () => {
    setFile(null);
    setPreview("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const take = (selected?: File) => {
    if (!selected) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(selected.type)) {
      toast.error("Choose a PNG, JPG or WebP image.");
      return;
    }

    if (selected.size > MAX_SIZE) {
      toast.error("Image size must be less than 5 MB.");
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setFormErrors((p) => ({ ...p, file: undefined }));
  };

  // Create
  useEffect(() => {
    if (!createData) return;

    toast.success(createData.message || "QR code created successfully.");
    setTitle("");
    setUpiId("");
    clearFile();
    dispatch(clearCreateQRAction());
    fetchQRs();
  }, [createData, dispatch, fetchQRs]);

  useEffect(() => {
    if (!createError) return;
    toast.error(errMsg(createErrorInfo, "Unable to create QR code."));
    dispatch(clearCreateQRAction());
  }, [createError, createErrorInfo, dispatch]);

  // Activate
  useEffect(() => {
    if (!activateData) return;

    toast.success(activateData.message || "QR code activated successfully.");
    setBusyId(null);
    dispatch(clearActivateQRAction());
    fetchQRs();
  }, [activateData, dispatch, fetchQRs]);

  useEffect(() => {
    if (!activateError) return;
    toast.error(errMsg(activateErrorInfo, "Unable to activate QR code."));
    setBusyId(null);
    dispatch(clearActivateQRAction());
  }, [activateError, activateErrorInfo, dispatch]);

  // Delete
  useEffect(() => {
    if (!deleteData) return;

    toast.success(deleteData.message || "QR code deleted successfully.");
    setBusyId(null);
    setQrToDelete(null);
    dispatch(clearDeleteQRAction());
    fetchQRs();
  }, [deleteData, dispatch, fetchQRs]);

  useEffect(() => {
    if (!deleteError) return;
    toast.error(errMsg(deleteErrorInfo, "Unable to delete QR code."));
    setBusyId(null);
    dispatch(clearDeleteQRAction());
  }, [deleteError, deleteErrorInfo, dispatch]);

  // List error → inline ErrorState
  useEffect(() => {
    if (!listError) return;
    setFetchError(errMsg(listErrorInfo, "Unable to fetch QR codes."));
    dispatch(clearAdminGetQRAction());
  }, [listError, listErrorInfo, dispatch]);

  const handleCreate = () => {
    if (busy) return;

    const errs: { title?: string; file?: string } = {};
    if (!title.trim()) errs.title = "Please enter a QR title.";
    if (!file) errs.file = "Please select a QR image.";

    setFormErrors(errs);
    if (Object.keys(errs).length || !file) return;

    const data = new FormData();
    data.append("title", title.trim());
    data.append("qr_image", file);
    data.append("upi_id", upiId.trim());

    dispatch(createQRAction(data));
  };

  const handleActivate = (qr: QRData) => {
    if (busy) return;
    setBusyId(qr.id);
    dispatch(activateQRAction({ endPoint: `/api/payments/qr/admin/${qr.id}/activate/` }));
  };

  const handleDelete = (qr: QRData) => {
    if (busy) return;

    if (qr.is_active) {
      toast.error("Activate another QR before deleting this one.");
      return;
    }
    setQrToDelete(qr);
  };

  const confirmDelete = () => {
    if (!qrToDelete || deleteLoading) return;
    setBusyId(qrToDelete.id);
    dispatch(deleteQRAction({ endPoint: `/api/payments/qr/admin/${qrToDelete.id}/delete/` }));
  };

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Payment QR codes"
        subtitle="Manage the QR codes users see when making deposits."
        action={
          <Button variant="outline" onClick={fetchQRs} disabled={listLoading || busy}>
            <RefreshCw className={cn("mr-2 h-4 w-4", listLoading && "animate-spin")} />
            Refresh
          </Button>
        }
      />

      {!isInitialLoad && !fetchError && qrs.length > 0 && (
        <motion.div
          variants={listVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-3 gap-3"
        >
          <StatTile label="Total" value={qrs.length} icon={QrCode} tone="bg-info/10 text-info" />
          <StatTile label="Active" value={qrs.filter((q) => q.is_active).length} icon={ShieldCheck} tone="bg-primary/10 text-primary" />
          <StatTile label="Inactive" value={qrs.filter((q) => !q.is_active).length} icon={X} tone="bg-warning/10 text-warning" />
        </motion.div>
      )}

      {/* Current QR + list */}
      {isInitialLoad ? (
        <QrSkeleton />
      ) : fetchError ? (
        <Card>
          <ErrorState title="Unable to load QR codes" description={fetchError} onRetry={fetchQRs} />
        </Card>
      ) : (
        <>
          <Card className="relative overflow-hidden p-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent"
            />

            <div className="relative border-b border-border p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <h2 className="font-semibold">Active deposit QR</h2>
              </div>
              <p className="mt-1 text-sm text-muted">This is the QR code currently shown to users.</p>
            </div>

            <div className="relative p-5">
              {activeQR ? (
                <motion.div
                  key={activeQR.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center gap-5 sm:flex-row"
                >
                  <div className="relative rounded-3xl bg-white p-3 shadow-lg ring-1 ring-primary/30">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={activeQR.qr_image} alt={activeQR.title} className="size-48 object-contain" />
                  </div>

                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                      <h3 className="text-lg font-bold">{activeQR.title}</h3>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                        <span className="relative flex size-2">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                          <span className="relative inline-flex size-2 rounded-full bg-primary" />
                        </span>
                        Live
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-center gap-1 text-sm text-muted sm:justify-start">
                      <span>UPI ID:</span>
                      <span className="break-all font-mono text-foreground">
                        {activeQR.upi_id || "Not provided"}
                      </span>
                      {activeQR.upi_id && <CopyButton value={activeQR.upi_id} label="UPI ID copied" />}
                    </div>

                    <p className="mt-2 text-xs text-muted">
                      Last updated {formatDateTime(activeQR.updated_at)}
                    </p>
                  </div>
                </motion.div>
              ) : (
                <EmptyState
                  size="sm"
                  icon={<QrCode className="h-6 w-6" />}
                  title="No active QR code"
                  hint="Upload a QR code below and activate it to accept deposits."
                />
              )}
            </div>
          </Card>

          {/* Create */}
          <Card className="relative overflow-hidden p-5">
            <div className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-primary" />
              <h2 className="font-semibold">Add new QR code</h2>
            </div>
            <p className="mt-1 text-sm text-muted">
              New QR codes stay inactive until you activate them.
            </p>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="space-y-4">
                <Field label="QR title" error={formErrors.title}>
                  <Input
                    placeholder="e.g. Main UPI QR"
                    value={title}
                    disabled={createLoading}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      setFormErrors((p) => ({ ...p, title: undefined }));
                    }}
                  />
                </Field>

                <Field label="UPI ID">
                  <Input
                    placeholder="example@upi"
                    value={upiId}
                    disabled={createLoading}
                    onChange={(e) => setUpiId(e.target.value)}
                  />
                </Field>

                <Field label="QR image" error={formErrors.file}>
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label="Upload QR image"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        fileRef.current?.click();
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDrag(true);
                    }}
                    onDragLeave={() => setDrag(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDrag(false);
                      if (!createLoading) take(e.dataTransfer.files[0]);
                    }}
                    onClick={() => !createLoading && fileRef.current?.click()}
                    className={cn(
                      "group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-gradient-to-b from-elevated to-surface p-6 text-center transition-all duration-200",
                      drag
                        ? "scale-[1.02] border-primary bg-primary/5"
                        : formErrors.file
                          ? "border-danger/60"
                          : "border-border hover:border-primary/60"
                    )}
                  >
                    <UploadCloud className="h-8 w-8 text-muted transition-transform group-hover:-translate-y-0.5" />
                    <p className="mt-2 text-sm font-medium">Drop image here or click to browse</p>
                    <p className="mt-1 text-xs text-muted">PNG, JPG or WebP · Maximum 5 MB</p>
                  </div>

                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    hidden
                    onChange={(e) => take(e.target.files?.[0])}
                  />
                </Field>

                <Button className="w-full" loading={createLoading} disabled={busy} onClick={handleCreate}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create QR code
                </Button>
              </div>

              {/* Preview */}
              <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-border bg-elevated p-4">
                <AnimatePresence mode="wait" initial={false}>
                  {preview ? (
                    <motion.div
                      key={preview}
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="flex flex-col items-center"
                    >
                      <div className="relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={preview}
                          alt="QR preview"
                          className="size-48 rounded-2xl bg-white object-contain p-2 shadow-md"
                        />
                        <button
                          type="button"
                          onClick={clearFile}
                          disabled={createLoading}
                          aria-label="Remove selected image"
                          className="absolute -right-2 -top-2 rounded-full bg-danger p-1.5 text-white shadow transition-transform hover:scale-110 active:scale-95"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mt-3 max-w-full truncate text-sm font-medium">{file?.name}</p>
                      <p className="text-xs text-muted">{file ? (file.size / 1024).toFixed(1) : 0} KB</p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center text-center text-muted"
                    >
                      <ImagePlus className="h-12 w-12" />
                      <p className="mt-2 text-sm">Your image preview will appear here.</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </Card>

          {/* All QR codes */}
          <section className="space-y-3">
            <div>
              <h2 className="text-lg font-bold">All QR codes</h2>
              <p className="text-sm text-muted">Manage previously uploaded payment QR codes.</p>
            </div>

            {qrs.length === 0 ? (
              <Card>
                <EmptyState
                  icon={<QrCode className="h-7 w-7" />}
                  title="No QR codes found"
                  hint="Upload your first payment QR code above."
                />
              </Card>
            ) : (
              <motion.div
                variants={listVariants}
                initial="hidden"
                animate="show"
                className="grid gap-3 md:grid-cols-2"
              >
                {qrs.map((qr) => {
                  const activating = activateLoading && busyId === qr.id;
                  const deleting = deleteLoading && busyId === qr.id;

                  return (
                    <motion.div key={qr.id} variants={itemVariants}>
                      <Card
                        className={cn(
                          "flex h-full flex-col gap-4 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md motion-reduce:hover:translate-y-0 sm:flex-row",
                          qr.is_active && "ring-1 ring-primary/40"
                        )}
                      >
                        <div className="flex shrink-0 justify-center rounded-2xl bg-white p-2 ring-1 ring-border">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={qr.qr_image} alt={qr.title} className="size-28 object-contain" />
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate font-semibold">{qr.title}</h3>
                            <StatusBadge status={qr.is_active ? "active" : "inactive"} />
                          </div>

                          <div className="mt-1 flex items-center gap-1 text-sm text-muted">
                            <span className="break-all font-mono">{qr.upi_id || "No UPI ID"}</span>
                            {qr.upi_id && <CopyButton value={qr.upi_id} label="UPI ID copied" />}
                          </div>

                          <p className="mt-1 text-xs text-muted">Updated {formatDateTime(qr.updated_at)}</p>

                          <div className="mt-auto flex flex-wrap gap-2 pt-4">
                            {!qr.is_active && (
                              <Button size="sm" loading={activating} disabled={busy} onClick={() => handleActivate(qr)}>
                                <CheckCircle2 className="mr-1.5 h-4 w-4" />
                                Activate
                              </Button>
                            )}

                            <Button
                              size="sm"
                              variant="danger"
                              loading={deleting}
                              disabled={busy || qr.is_active}
                              title={qr.is_active ? "Activate another QR before deleting this one" : undefined}
                              onClick={() => handleDelete(qr)}
                            >
                              <Trash2 className="mr-1.5 h-4 w-4" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </section>
        </>
      )}

      {/* Delete confirmation */}
      <Modal
        open={!!qrToDelete}
        onClose={() => {
          if (!deleteLoading) setQrToDelete(null);
        }}
        title="Delete QR code?"
        description="Are you sure you want to delete this payment QR code?"
        footer={
          <>
            <Button variant="outline" className="flex-1" onClick={() => setQrToDelete(null)} disabled={deleteLoading}>
              Cancel
            </Button>
            <Button variant="dangerSolid" className="flex-1" onClick={confirmDelete} loading={deleteLoading} disabled={deleteLoading}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete QR
            </Button>
          </>
        }
      >
        {qrToDelete && (
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-elevated p-3">
            <div className="shrink-0 rounded-xl bg-white p-2 ring-1 ring-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrToDelete.qr_image} alt={qrToDelete.title} className="size-16 object-contain" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold">{qrToDelete.title}</p>
              <p className="break-all text-sm text-muted">{qrToDelete.upi_id || "No UPI ID"}</p>
            </div>
          </div>
        )}

        <p className="mt-4 text-sm text-muted">
          This action cannot be undone. The QR code image will also be deleted.
        </p>
      </Modal>
    </div>
  );
}