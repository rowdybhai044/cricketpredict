"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  Plus,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  createQRAction,
  clearCreateQRAction,
  deleteQRAction,
  clearDeleteQRAction,
  activateQRAction,
  clearActivateQRAction,
  adminGetQRAction,
  clearAdminGetQRAction,
} from "@/store/actions";

import type { QRData } from "@/types/matches/responses";

import { formatDateTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/empty-state";
import {
  PageHeader,
  ListSkeleton,
  errMsg,
  itemVariants,
  listVariants,
} from "@/components/admin/shared";
import { Modal } from "@/components/ui/modal";


export default function AdminQr() {
  const dispatch = useAppDispatch();
  const fileRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [upiId, setUpiId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [drag, setDrag] = useState(false);
  const [formError, setFormError] = useState("");

  const [qrToDelete, setQrToDelete] = useState<QRData | null>(null);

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

  const [busyId, setBusyId] = useState<number | null>(null);

  const qrs: QRData[] = listData?.results ?? [];
  const activeQR = qrs.find((qr) => qr.is_active);

  // Fetch QR codes
  const fetchQRs = () => {
    dispatch(
      adminGetQRAction()
    );
  };

  useEffect(() => {
    fetchQRs();

    return () => {
      dispatch(clearAdminGetQRAction());
    };
  }, [dispatch]);

  // Select image
  const take = (selected?: File) => {
    if (!selected) return;

    if (!selected.type.startsWith("image/")) {
      toast.error("Choose a valid image file.");
      return;
    }

    if (selected.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5 MB.");
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setFormError("");
  };

  // Cleanup preview URL
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  // Create QR success
  useEffect(() => {
    if (!createData) return;

    toast.success(
      createData.message || "QR code created successfully."
    );

    setTitle("");
    setUpiId("");
    setFile(null);
    setPreview("");

    if (fileRef.current) {
      fileRef.current.value = "";
    }

    dispatch(clearCreateQRAction());
    fetchQRs();
  }, [createData, dispatch]);

  // Create QR error
  useEffect(() => {
    if (!createError) return;

    toast.error(
      errMsg(createErrorInfo, "Unable to create QR code.")
    );

    dispatch(clearCreateQRAction());
  }, [createError, createErrorInfo, dispatch]);

  // Activate QR success
  useEffect(() => {
    if (!activateData) return;

    toast.success(
      activateData.message || "QR code activated successfully."
    );

    setBusyId(null);
    dispatch(clearActivateQRAction());
    fetchQRs();
  }, [activateData, dispatch]);

  // Activate QR error
  useEffect(() => {
    if (!activateError) return;

    toast.error(
      errMsg(activateErrorInfo, "Unable to activate QR code.")
    );

    setBusyId(null);
    dispatch(clearActivateQRAction());
  }, [activateError, activateErrorInfo, dispatch]);

  // Delete QR success
  useEffect(() => {
    if (!deleteData) return;

    toast.success(
      deleteData.message || "QR code deleted successfully."
    );

    setBusyId(null);
    setQrToDelete(null);

    dispatch(clearDeleteQRAction());
    fetchQRs();
  }, [deleteData, dispatch]);

  // Delete QR error
  useEffect(() => {
    if (!deleteError) return;

    toast.error(
      errMsg(deleteErrorInfo, "Unable to delete QR code.")
    );

    setBusyId(null);
    dispatch(clearDeleteQRAction());
  }, [deleteError, deleteErrorInfo, dispatch]);

  // List error
  useEffect(() => {
    if (!listError) return;

    toast.error(
      errMsg(listErrorInfo, "Unable to fetch QR codes.")
    );

    dispatch(clearAdminGetQRAction());
  }, [listError, listErrorInfo, dispatch]);

  // Create QR
  const handleCreate = () => {
    if (createLoading) return;

    if (!title.trim()) {
      setFormError("Please enter a QR title.");
      return;
    }

    if (!file) {
      setFormError("Please select a QR image.");
      return;
    }

    const formData = new FormData();

    formData.append("title", title.trim());
    formData.append("qr_image", file);
    formData.append("upi_id", upiId.trim());

    setFormError("");

    dispatch(
      createQRAction(formData)
    );
  };

  // Activate QR
  const handleActivate = (qr: QRData) => {
    if (activateLoading || deleteLoading) return;

    setBusyId(qr.id);

    dispatch(
      activateQRAction({
        endPoint: `/api/payments/qr/admin/${qr.id}/activate/`,
      })
    );
  };

  // Open delete confirmation modal
  const handleDelete = (qr: QRData) => {
    if (busy) return;

    if (qr.is_active) {
      toast.error("Deactivate this QR before deleting it.");
      return;
    }

    setQrToDelete(qr);
  };

  // Confirm deletion
  const confirmDelete = () => {
    if (!qrToDelete || deleteLoading) return;

    setBusyId(qrToDelete.id);

    dispatch(
      deleteQRAction({
        endPoint: `/api/payments/qr/admin/${qrToDelete.id}/delete/`,
      })
    );
  };

  const busy = createLoading || activateLoading || deleteLoading;

  return (
    <div className="space-y-6 pb-10">

      <PageHeader
        title="Payment QR codes"
        subtitle="Manage the QR codes users see when making deposits."
        action={
          <Button
            variant="outline"
            onClick={fetchQRs}
            disabled={listLoading || busy}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        }
      />

      {/* Active QR */}
      <Card className="overflow-hidden p-0">
        <div className="border-b border-border p-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Active deposit QR</h2>
          </div>
          <p className="mt-1 text-sm text-muted">
            This is the QR code currently available to users.
          </p>
        </div>

        <div className="p-5">
          {listLoading ? (
            <div className="flex flex-col items-center gap-3">
              <div className="h-52 w-52 animate-pulse rounded-xl bg-elevated" />
              <div className="h-4 w-40 animate-pulse rounded bg-elevated" />
            </div>
          ) : activeQR ? (
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
              <div className="rounded-2xl border border-border bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeQR.qr_image}
                  alt={activeQR.title}
                  className="h-48 w-48 object-contain"
                />
              </div>

              <div className="min-w-0 flex-1 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <h3 className="text-lg font-bold">
                    {activeQR.title}
                  </h3>
                  <StatusBadge status="active" />
                </div>

                <p className="mt-2 text-sm text-muted">
                  UPI ID: {activeQR.upi_id || "Not provided"}
                </p>

                <p className="mt-2 text-xs text-muted">
                  Last updated: {formatDateTime(activeQR.updated_at)}
                </p>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={<QrCode className="h-7 w-7" />}
              title="No active QR code"
              hint="Create a QR code and activate it to accept deposits."
            />
          )}
        </div>
      </Card>

      {/* Create QR */}
      <Card className="p-5">
        <div className="flex items-center gap-2">
          <Plus className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Add new QR code</h2>
        </div>

        <p className="mt-1 text-sm text-muted">
          Newly uploaded QR codes are inactive until you activate them.
        </p>

        <div className="mt-5 grid gap-5 md:grid-cols-2">

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                QR title
              </label>
              <Input
                placeholder="e.g. Main UPI QR"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={createLoading}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                UPI ID
              </label>
              <Input
                placeholder="example@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                disabled={createLoading}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                QR image
              </label>

              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hidden
                onChange={(e) => take(e.target.files?.[0])}
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDrag(true);
                }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDrag(false);
                  take(e.dataTransfer.files[0]);
                }}
                onClick={() => !createLoading && fileRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${drag
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
                  }`}
              >
                <UploadCloud className="h-8 w-8 text-muted" />
                <p className="mt-2 text-sm font-medium">
                  Drop image here or click to browse
                </p>
                <p className="mt-1 text-xs text-muted">
                  PNG, JPG or WebP · Maximum 5 MB
                </p>
              </div>
            </div>

            {formError && (
              <p className="text-sm text-danger">{formError}</p>
            )}

            <Button
              className="w-full"
              loading={createLoading}
              disabled={busy}
              onClick={handleCreate}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create QR code
            </Button>
          </div>

          {/* Preview */}
          <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-border bg-elevated p-4">
            {preview ? (
              <>
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preview}
                    alt="QR preview"
                    className="h-48 w-48 rounded-lg bg-white object-contain p-2"
                  />

                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      setPreview("");
                      if (fileRef.current) fileRef.current.value = "";
                    }}
                    className="absolute -right-2 -top-2 rounded-full bg-danger p-1.5 text-white"
                    aria-label="Remove selected image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-3 max-w-full truncate text-sm font-medium">
                  {file?.name}
                </p>
                <p className="text-xs text-muted">
                  {file ? (file.size / 1024).toFixed(1) : 0} KB
                </p>
              </>
            ) : (
              <>
                <ImagePlus className="h-12 w-12 text-muted" />
                <p className="mt-2 text-sm text-muted">
                  Your image preview will appear here.
                </p>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* All QR codes */}
      <div className="space-y-3">
        <div>
          <h2 className="text-lg font-bold">All QR codes</h2>
          <p className="text-sm text-muted">
            Manage previously uploaded payment QR codes.
          </p>
        </div>

        {listLoading ? (
          <ListSkeleton rows={3} />
        ) : qrs.length === 0 ? (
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
            {qrs.map((qr) => (
              <motion.div key={qr.id} variants={itemVariants}>
                <Card className="flex flex-col gap-4 p-4 sm:flex-row">
                  <div className="flex shrink-0 justify-center rounded-xl bg-white p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qr.qr_image}
                      alt={qr.title}
                      className="h-28 w-28 object-contain"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-semibold">
                        {qr.title}
                      </h3>
                      {qr.is_active ? (
                        <StatusBadge status="active" />
                      ) : (
                        <StatusBadge status="inactive" />
                      )}
                    </div>

                    <p className="mt-1 break-all text-sm text-muted">
                      {qr.upi_id || "No UPI ID"}
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      Updated {formatDateTime(qr.updated_at)}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {!qr.is_active && (
                        <Button
                          size="sm"
                          onClick={() => handleActivate(qr)}
                          loading={activateLoading && busyId === qr.id}
                          disabled={busy}
                        >
                          <CheckCircle2 className="mr-1.5 h-4 w-4" />
                          Activate
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleDelete(qr)}
                        loading={deleteLoading && busyId === qr.id}
                        disabled={busy || qr.is_active}
                      >
                        <Trash2 className="mr-1.5 h-4 w-4" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <Modal
        open={!!qrToDelete}
        onClose={() => {
          if (!deleteLoading) {
            setQrToDelete(null);
          }
        }}
        title="Delete QR code?"
        description="Are you sure you want to delete this payment QR code?"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setQrToDelete(null)}
              disabled={deleteLoading}
            >
              Cancel
            </Button>

            <Button
              variant="danger"
              onClick={confirmDelete}
              loading={deleteLoading}
              disabled={deleteLoading}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete QR
            </Button>
          </>
        }
      >
        {qrToDelete && (
          <div className="flex items-center gap-3 rounded-xl border border-border p-3">
            <div className="shrink-0 rounded-lg bg-white p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrToDelete.qr_image}
                alt={qrToDelete.title}
                className="h-16 w-16 object-contain"
              />
            </div>

            <div className="min-w-0">
              <p className="truncate font-semibold">
                {qrToDelete.title}
              </p>
              <p className="break-all text-sm text-muted">
                {qrToDelete.upi_id || "No UPI ID"}
              </p>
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