"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Pencil,
  Phone,
  Plus,
  Receipt,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
  Users as UsersIcon,
  Wallet,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import {
  clearCreateAdminAction,
  clearGetAllUsersAction,
  clearGetUserByIDAction,
  clearUpdateAdminAction,
  clearUserStatusAction,
  clearWalletAdjustmentAction,
  createAdminAction,
  getAllUsersAction,
  getUserByIDAction,
  updateAdminAction,
  userStatusAction,
  walletAdjustmentAction
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { WalletAdjustmentPayload } from "@/types/matches/payloads";
import type { WalletAdjustmentResponse } from "@/types/matches/responses";

import {
  Avatar,
  PageHeader,
  SearchInput,
  StatTile,
  errMsg,
  itemVariants,
  listVariants,
} from "@/components/admin/shared";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Pagination } from "@/components/common/pagination";
import { Skeleton } from "@/components/skeletons/skeleton";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Chips } from "@/components/ui/tabs";
import { Admin_Role, RoleType, User_Role } from "@/constants";
import { cn, formatDateTime, inr } from "@/lib/utils";

interface AdminUser {
  id: number;
  mobile: string;
  name: string;
  date_of_birth: string | null;
  role: "user" | "admin";
  wallet_balance: string;
  is_active: boolean;
  is_superuser: boolean;
  date_joined: string;
}

interface AdminUserDetail extends AdminUser {
  is_staff: boolean;
}

interface AdminUserListResponse {
  success: boolean;
  message: string;
  count: number;
  next: string | null;
  previous: string | null;
  results: AdminUser[];
}

interface AdminUserDetailResponse {
  success: boolean;
  data: AdminUserDetail;
}

interface AdminActionResponse {
  success: boolean;
  message: string;
  data?: AdminUserDetail;
}

interface AdminForm {
  name: string;
  mobile: string;
  date_of_birth: string;
  password: string;
  confirm_password: string;
}

type RoleFilter = "all" | RoleType;
type ActiveFilter = "all" | "true" | "false";

const PAGE_SIZE = 10;

const EMPTY_FORM: AdminForm = {
  name: "",
  mobile: "",
  date_of_birth: "",
  password: "",
  confirm_password: "",
};

function UsersSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <Card className="divide-y divide-border" role="status" aria-busy="true">
      <span className="sr-only">Loading accounts</span>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-4">
          <Skeleton variant="circle" className="size-10" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          <div className="space-y-2">
            <Skeleton className="ml-auto h-4 w-16" />
            <Skeleton className="ml-auto h-5 w-14 rounded-full" />
          </div>
        </div>
      ))}
    </Card>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-elevated p-3">
      <div className="rounded-lg bg-surface p-2 text-muted ring-1 ring-border">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted">{label}</p>
        <p className="truncate text-sm font-medium tabular-nums">{value}</p>
      </div>
    </div>
  );
}

export default function AdminUsers() {
  const dispatch = useAppDispatch();

  const [search, setSearch] = useState("");
  const [searchKey, setSearchKey] = useState(0); // remounts SearchInput on reset
  const [role, setRole] = useState<RoleFilter>("all");
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("all");
  const [page, setPage] = useState(1);

  const [fetchError, setFetchError] = useState("");
  const [detailFetchError, setDetailFetchError] = useState("");

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editingAdminId, setEditingAdminId] = useState<number | null>(null);
  const [form, setForm] = useState<AdminForm>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof AdminForm, string>>>({});
  const [showPw, setShowPw] = useState(false);

  const [adjOpen, setAdjOpen] = useState(false);
  const [adjStep, setAdjStep] = useState<"form" | "confirm">("form");
  const [adjError, setAdjError] = useState("");
  const [adj, setAdj] = useState<{
    direction: "credit" | "debit";
    amount: string;
    description: string;
  }>({ direction: "credit", amount: "", description: "" });

  useEffect(() => {
    setIsSuperAdmin(localStorage.getItem("isSuperAdmin") === "true");
  }, []);

  const {
    loading: listLoading,
    successData: listData,
    error: listError,
    errorInfo: listErrorInfo,
  } = useAppSelector((state) => state.getAllUsersReducer);

  const {
    loading: detailLoading,
    successData: detailData,
    error: detailError,
    errorInfo: detailErrorInfo,
  } = useAppSelector((state) => state.getUserByIDReducer);

  const {
    loading: statusLoading,
    successData: statusData,
    error: statusError,
    errorInfo: statusErrorInfo,
  } = useAppSelector((state) => state.userStatusReducer);

  const {
    loading: createLoading,
    successData: createData,
    error: createError,
    errorInfo: createErrorInfo,
  } = useAppSelector((state) => state.createAdminReducer);

  const {
    loading: updateLoading,
    successData: updateData,
    error: updateError,
    errorInfo: updateErrorInfo,
  } = useAppSelector((state) => state.updateAdminReducer);

  const {
    loading: transactionsLoading,
    successData: transactionsSuccessData,
    error: transactionsError,
    errorInfo: transactionsErrorInfo,
  } = useAppSelector((state) => state.transactionsReducer);

  const {
    loading: adjustmentLoading,
    successData: adjustmentSuccessData,
    error: adjustmentError,
    errorInfo: adjustmentErrorInfo,
  } = useAppSelector((state) => state.walletAdjustmentReducer);

  const typedList = listData as AdminUserListResponse | null;
  const users: AdminUser[] = typedList?.results ?? [];
  const totalCount = typedList?.count ?? 0;
  const detail: AdminUserDetail | null =
    (detailData as AdminUserDetailResponse | null)?.data ?? null;

  const adjAmount = Number(adj.amount) || 0;
  const balanceNow = Number(detail?.wallet_balance) || 0;
  const balanceAfter =
    adj.direction === "credit" ? balanceNow + adjAmount : balanceNow - adjAmount;

  const adjAmountErr = !adj.amount
    ? ""
    : adjAmount <= 0
      ? "Enter an amount greater than 0."
      : adj.direction === "debit" && adjAmount > balanceNow
        ? `A debit can't exceed the current balance (${inr(balanceNow)}).`
        : "";

  const adjDescErr =
    adj.description && adj.description.trim().length < 3
      ? "Add a short reason (3+ characters)."
      : "";

  const adjValid =
    adjAmount > 0 && !adjAmountErr && adj.description.trim().length >= 3;

  const isCredit = adj.direction === "credit";

  const formLoading = createLoading || updateLoading;

  const listEndpoint = useMemo(() => {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(PAGE_SIZE),
    });

    if (search.trim()) params.set("search", search.trim());
    if (role !== "all") params.set("role", role);
    if (activeFilter !== "all") params.set("is_active", activeFilter);

    return `/api/auth/admin/?${params.toString()}`;
  }, [page, search, role, activeFilter]);

  const fetchUsers = useCallback(() => {
    setFetchError("");
    dispatch(getAllUsersAction({ endPoint: listEndpoint }));
  }, [dispatch, listEndpoint]);

  const fetchDetail = useCallback(
    (id: number) => {
      setDetailFetchError("");
      dispatch(getUserByIDAction({ endPoint: `/api/auth/admin/${id}/` }));
    },
    [dispatch]
  );

  const REASONS = {
    credit: ["Promotional bonus", "Deposit correction", "Goodwill credit"],
    debit: ["Duplicate credit reversal", "Balance correction", "Policy violation"],
  } as const;

  const openAdjust = () => {
    if (!detail || detail.role !== User_Role) return;

    dispatch(clearWalletAdjustmentAction());
    setAdj({ direction: "credit", amount: "", description: "" });
    setAdjError("");
    setAdjStep("form");
    setAdjOpen(true);
  };

  const closeAdjust = () => {
    if (adjustmentLoading) return;
    setAdjOpen(false);
    dispatch(clearWalletAdjustmentAction());
  };

  const submitAdjust = () => {
    if (!detail || detail.role !== User_Role || !adjValid || adjustmentLoading) return;

    setAdjError("");

    const payload: WalletAdjustmentPayload = {
      user_id: detail.id,
      amount: adjAmount.toFixed(2),
      direction: adj.direction,
      description: adj.description.trim(),
    };

    dispatch(walletAdjustmentAction(payload));
  };

  // success
  useEffect(() => {
    if (!adjustmentSuccessData) return;

    const res = adjustmentSuccessData as WalletAdjustmentResponse;

    toast.success(res.message || "Wallet updated.", {
      description: `New balance ${inr(Number(res.wallet_balance))}`,
    });

    dispatch(clearWalletAdjustmentAction());
    setAdjOpen(false);
    fetchUsers();
    if (selectedId) fetchDetail(selectedId);
  }, [adjustmentSuccessData, dispatch, fetchUsers, fetchDetail, selectedId]);

  // error: go back to the form so the admin can fix it
  useEffect(() => {
    if (!adjustmentError) return;

    setAdjError(errMsg(adjustmentErrorInfo, "Unable to adjust the wallet."));
    setAdjStep("form");
    dispatch(clearWalletAdjustmentAction());
  }, [adjustmentError, adjustmentErrorInfo, dispatch]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    return () => {
      dispatch(clearGetAllUsersAction());
      dispatch(clearGetUserByIDAction());
      dispatch(clearWalletAdjustmentAction());
    };
  }, [dispatch]);

  useEffect(() => {
    if (!selectedId) return;
    fetchDetail(selectedId);
    return () => {
      dispatch(clearGetUserByIDAction());
    };
  }, [dispatch, selectedId, fetchDetail]);

  // List error
  useEffect(() => {
    if (!listError) return;
    setFetchError(errMsg(listErrorInfo, "Unable to fetch users."));
    dispatch(clearGetAllUsersAction());
  }, [listError, listErrorInfo, dispatch]);

  // Detail error
  useEffect(() => {
    if (!detailError) return;
    setDetailFetchError(errMsg(detailErrorInfo, "Unable to fetch user details."));
    dispatch(clearGetUserByIDAction());
  }, [detailError, detailErrorInfo, dispatch]);

  // Status success
  useEffect(() => {
    if (!statusData) return;

    toast.success(statusData.message || "Account status updated successfully.");
    dispatch(clearUserStatusAction());
    fetchUsers();
    if (selectedId) fetchDetail(selectedId);
  }, [statusData, dispatch, fetchUsers, fetchDetail, selectedId]);

  useEffect(() => {
    if (!statusError) return;
    toast.error(errMsg(statusErrorInfo, "Unable to update account status."));
    dispatch(clearUserStatusAction());
  }, [statusError, statusErrorInfo, dispatch]);

  const resetForm = () => {
    setFormOpen(false);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setShowPw(false);
    setEditingAdminId(null);
  };

  // Create success
  useEffect(() => {
    if (!createData) return;

    toast.success((createData as AdminActionResponse).message || "Admin created successfully.");
    dispatch(clearCreateAdminAction());
    resetForm();

    if (page === 1) fetchUsers();
    else setPage(1);
  }, [createData, dispatch, page, fetchUsers]);

  useEffect(() => {
    if (!createError) return;
    toast.error(errMsg(createErrorInfo, "Unable to create admin."));
    dispatch(clearCreateAdminAction());
  }, [createError, createErrorInfo, dispatch]);

  // Update success
  useEffect(() => {
    if (!updateData) return;

    toast.success((updateData as AdminActionResponse).message || "Admin updated successfully.");
    dispatch(clearUpdateAdminAction());
    resetForm();
    fetchUsers();
    if (selectedId) fetchDetail(selectedId);
  }, [updateData, dispatch, fetchUsers, fetchDetail, selectedId]);

  useEffect(() => {
    if (!updateError) return;
    toast.error(errMsg(updateErrorInfo, "Unable to update admin."));
    dispatch(clearUpdateAdminAction());
  }, [updateError, updateErrorInfo, dispatch]);

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  const hasFilters = !!search || role !== "all" || activeFilter !== "all";

  const resetFilters = () => {
    setSearch("");
    setSearchKey((k) => k + 1);
    setRole("all");
    setActiveFilter("all");
    setPage(1);
  };

  const openDetails = (user: AdminUser) => {
    dispatch(clearGetUserByIDAction());
    setSelectedId(user.id);
  };

  const closeDetails = () => {
    setSelectedId(null);
    setDetailFetchError("");
    dispatch(clearGetUserByIDAction());
  };

  const handleStatusChange = (user: AdminUserDetail) => {
    if (!isSuperAdmin || statusLoading) return;

    if (user.is_superuser) {
      toast.error("You cannot modify a super admin account.");
      return;
    }

    dispatch(
      userStatusAction({
        endPoint: `/api/auth/admin/${user.id}/status/`,
        is_active: !user.is_active,
      })
    );
  };

  const openCreateForm = () => {
    if (!isSuperAdmin) return;

    dispatch(clearCreateAdminAction());
    dispatch(clearUpdateAdminAction());

    setFormMode("create");
    setEditingAdminId(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEditForm = (admin: AdminUserDetail) => {
    if (!isSuperAdmin) return;

    if (admin.role !== Admin_Role || admin.is_superuser) {
      toast.error("Only regular admin accounts can be edited.");
      return;
    }

    dispatch(clearCreateAdminAction());
    dispatch(clearUpdateAdminAction());

    setFormMode("edit");
    setEditingAdminId(admin.id);
    setFormErrors({});
    setForm({
      name: admin.name || "",
      mobile: admin.mobile || "",
      date_of_birth: admin.date_of_birth || "",
      password: "",
      confirm_password: "",
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    if (formLoading) return;
    resetForm();
    dispatch(clearCreateAdminAction());
    dispatch(clearUpdateAdminAction());
  };

  const updateForm = (field: keyof AdminForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleAdminSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!isSuperAdmin) {
      toast.error("Only super admins can manage admin accounts.");
      return;
    }

    const name = form.name.trim();
    const mobile = form.mobile.trim();
    const { password, confirm_password: confirmPassword } = form;
    const errs: Partial<Record<keyof AdminForm, string>> = {};

    if (!name) errs.name = "Please enter the admin name.";
    if (!mobile) errs.mobile = "Please enter the mobile number.";
    else if (!/^[0-9]{10,15}$/.test(mobile)) errs.mobile = "Enter a valid mobile number.";

    const passwordRequired = formMode === "create" || !!password || !!confirmPassword;
    if (passwordRequired) {
      if (password.length < 6) errs.password = "Password must contain at least 6 characters.";
      else if (password !== confirmPassword) errs.confirm_password = "Passwords do not match.";
    }

    setFormErrors(errs);
    if (Object.keys(errs).length) return;

    if (formMode === "create") {
      dispatch(
        createAdminAction({
          name,
          mobile,
          date_of_birth: form.date_of_birth || null,
          password,
          confirm_password: confirmPassword,
        })
      );
      return;
    }

    if (!editingAdminId) return;

    dispatch(
      updateAdminAction({
        endPoint: `/api/auth/admin/admins/${editingAdminId}/`,
        name,
        mobile,
        date_of_birth: form.date_of_birth || null,
        ...(password ? { password, confirm_password: confirmPassword } : {}),
      })
    );
  };

  const isInitialLoad = listLoading || (!listData && !fetchError);
  const showStats = !isInitialLoad && !fetchError && users.length > 0;

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Users"
        subtitle="View and manage registered users and admin accounts."
        action={
          <div className="flex flex-wrap gap-2">
            {isSuperAdmin && (
              <Button className="transition-transform active:scale-95" onClick={openCreateForm}>
                <Plus className="mr-2 h-4 w-4" />
                Create admin
              </Button>
            )}
            <Button variant="outline" onClick={fetchUsers} disabled={listLoading}>
              <RefreshCw className={cn("mr-2 h-4 w-4", listLoading && "animate-spin")} />
              Refresh
            </Button>
          </div>
        }
      />

      {showStats && (
        <motion.div
          variants={listVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 gap-3 lg:grid-cols-3"
        >
          <StatTile label={hasFilters ? "Matching accounts" : "Total accounts"} value={totalCount} icon={UsersIcon} tone="bg-info/10 text-info" />
          <StatTile label="Active on this page" value={users.filter((u) => u.is_active).length} icon={BadgeCheck} tone="bg-primary/10 text-primary" />
          <div className="col-span-2 lg:col-span-1">
            <StatTile label="Admins on this page" value={users.filter((u) => u.role === Admin_Role).length} icon={ShieldCheck} tone="bg-warning/10 text-warning" />
          </div>
        </motion.div>
      )}

      {/* Filters */}
      <Card className="space-y-4 p-4">
        <SearchInput key={searchKey} onSearch={handleSearch} placeholder="Search name or mobile…" />

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <Chips<RoleFilter>
              value={role}
              onChange={(v) => {
                setRole(v);
                setPage(1);
              }}
              items={[
                { value: "all", label: "All roles" },
                { value: User_Role as RoleType, label: "Users" },
                { value: Admin_Role as RoleType, label: "Admins" },
              ]}
            />
            <Chips<ActiveFilter>
              value={activeFilter}
              onChange={(v) => {
                setActiveFilter(v);
                setPage(1);
              }}
              items={[
                { value: "all", label: "Any status" },
                { value: "true", label: "Active" },
                { value: "false", label: "Inactive" },
              ]}
            />
          </div>

          {hasFilters && (
            <Button size="sm" variant="ghost" onClick={resetFilters}>
              Clear filters
            </Button>
          )}
        </div>
      </Card>

      {/* List */}
      {isInitialLoad ? (
        <UsersSkeleton rows={6} />
      ) : fetchError ? (
        <Card>
          <ErrorState title="Unable to load users" description={fetchError} onRetry={fetchUsers} />
        </Card>
      ) : users.length === 0 ? (
        <Card>
          <EmptyState
            icon={<UsersIcon className="h-7 w-7" />}
            title={hasFilters ? "No matching accounts" : "No accounts yet"}
            hint={hasFilters ? "Try changing your search or filters." : "Registered users will show up here."}
            action={
              hasFilters ? (
                <Button variant="outline" onClick={resetFilters}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        </Card>
      ) : (
        <>
          <motion.div
            key={listEndpoint}
            variants={listVariants}
            initial="hidden"
            animate="show"
            className={cn("transition-opacity", listLoading && "opacity-60")}
          >
            <Card className="divide-y divide-border overflow-hidden p-0">
              {users.map((user) => (
                <motion.button
                  key={user.id}
                  variants={itemVariants}
                  type="button"
                  onClick={() => openDetails(user)}
                  className="group flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-elevated active:bg-elevated/80"
                >
                  <Avatar name={user.name || user.mobile} />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-semibold">{user.name || "Unnamed user"}</p>
                      {user.role === Admin_Role && <StatusBadge status="admin" />}
                      {user.is_superuser && <StatusBadge status="super admin" />}
                    </div>
                    <p className="mt-0.5 text-sm text-muted tabular-nums">+91 {user.mobile}</p>
                    <p className="mt-0.5 text-xs text-muted">Joined {formatDateTime(user.date_joined)}</p>
                  </div>

                  <div className="shrink-0 space-y-1.5 text-right">
                    <p className="font-semibold tabular-nums">{inr(Number(user.wallet_balance), false)}</p>
                    <StatusBadge status={user.is_active ? "active" : "inactive"} />
                  </div>
                </motion.button>
              ))}
            </Card>
          </motion.div>

          <Pagination
            page={page}
            total={totalCount}
            pageSize={PAGE_SIZE}
            itemLabel="accounts"
            onPageChange={setPage}
          />
        </>
      )}

      {/* User details sheet */}
      <Modal
        open={selectedId !== null}
        onClose={closeDetails}
        variant="sheet"
        title={detail?.name || "User details"}
        description={detail ? `Account ID: ${detail.id}` : "Account information"}
      >
        {detailLoading && !detail ? (
          <div className="space-y-3 py-2" role="status" aria-busy="true">
            <span className="sr-only">Loading account</span>
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
          </div>
        ) : detailFetchError ? (
          <ErrorState
            size="sm"
            title="Unable to load account"
            description={detailFetchError}
            onRetry={() => selectedId && fetchDetail(selectedId)}
          />
        ) : detail ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            {/* Hero */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/15 via-primary/5 to-transparent p-4 ring-1 ring-primary/15">
              <div className="flex items-center gap-3">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-xl font-bold uppercase text-primary-fg shadow-sm">
                  {(detail.name || detail.mobile).charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-lg font-bold">{detail.name || "Unnamed user"}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <StatusBadge status={detail.role} />
                    {detail.is_superuser && <StatusBadge status="super admin" />}
                    <StatusBadge status={detail.is_active ? "active" : "inactive"} />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-xl bg-surface/80 p-3 ring-1 ring-border backdrop-blur">
                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                  <Wallet className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-muted">Wallet balance</p>
                  <p className="text-2xl font-bold tabular-nums">{inr(Number(detail.wallet_balance))}</p>
                </div>
              </div>
            </div>

            {detail.role === User_Role ? (
              <div className="grid grid-cols-2 gap-2">
                <Button onClick={openAdjust}>
                  <SlidersHorizontal className="mr-2 h-4 w-4" />
                  Adjust wallet
                </Button>

                <Link href={`/admin/users/${detail.id}/transactions`} className="block">
                  <Button variant="outline" className="w-full">
                    <Receipt className="mr-2 h-4 w-4" />
                    Transactions
                  </Button>
                </Link>
              </div>
            ) : (
              <p className="flex items-start gap-2 rounded-xl bg-elevated p-3 text-xs text-muted">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Wallet adjustments and transactions are only available for user accounts.
              </p>
            )}

            <div className="grid gap-2">
              <InfoRow icon={UserRound} label="Full name" value={detail.name || "Not provided"} />
              <InfoRow icon={Phone} label="Mobile number" value={`+91 ${detail.mobile}`} />
              <InfoRow icon={CalendarDays} label="Date of birth" value={detail.date_of_birth || "Not provided"} />
              <InfoRow icon={CalendarDays} label="Date joined" value={formatDateTime(detail.date_joined)} />
            </div>

            {isSuperAdmin && (
              <Card className="space-y-3 p-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Account management</h3>
                </div>

                {detail.is_superuser ? (
                  <p className="text-sm text-muted">
                    Super admin accounts cannot be edited or have their status changed.
                  </p>
                ) : (
                  <>
                    {detail.role === Admin_Role && (
                      <Button variant="outline" className="w-full" onClick={() => openEditForm(detail)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit admin
                      </Button>
                    )}

                    <p className="text-sm text-muted">
                      {detail.is_active
                        ? "Deactivate this account to prevent the account holder from logging in."
                        : "Activate this account to allow the account holder to log in again."}
                    </p>

                    <Button
                      className="w-full"
                      variant={detail.is_active ? "danger" : "primary"}
                      loading={statusLoading}
                      disabled={statusLoading}
                      onClick={() => handleStatusChange(detail)}
                    >
                      {detail.is_active ? (
                        <>
                          <XCircle className="mr-2 h-4 w-4" />
                          Deactivate account
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="mr-2 h-4 w-4" />
                          Activate account
                        </>
                      )}
                    </Button>
                  </>
                )}
              </Card>
            )}
          </motion.div>
        ) : null}
      </Modal>

      {/* Create / Edit admin */}
      <Modal
        open={formOpen}
        onClose={closeForm}
        title={formMode === "create" ? "Create admin" : "Edit admin"}
        description={
          formMode === "create"
            ? "Create a new regular admin account."
            : "Update this regular admin's account details."
        }
        footer={
          <>
            <Button type="button" variant="outline" className="flex-1" onClick={closeForm} disabled={formLoading}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="admin-form"
              className="flex-1"
              loading={formLoading}
              disabled={formLoading || !isSuperAdmin}
            >
              {formMode === "create" ? "Create admin" : "Save changes"}
            </Button>
          </>
        }
      >
        <form id="admin-form" onSubmit={handleAdminSubmit} noValidate className="space-y-4">
          <Field label="Full name" error={formErrors.name}>
            <Input
              placeholder="Enter admin name"
              value={form.name}
              maxLength={100}
              disabled={formLoading}
              onChange={(e) => updateForm("name", e.target.value)}
            />
          </Field>

          <Field label="Mobile number" error={formErrors.mobile}>
            <Input
              placeholder="Enter mobile number"
              inputMode="numeric"
              maxLength={15}
              value={form.mobile}
              disabled={formLoading}
              onChange={(e) => updateForm("mobile", e.target.value.replace(/\D/g, ""))}
            />
          </Field>

          <Field label="Date of birth">
            <Input
              type="date"
              value={form.date_of_birth}
              disabled={formLoading}
              onChange={(e) => updateForm("date_of_birth", e.target.value)}
            />
          </Field>

          <Field
            label={formMode === "create" ? "Password" : "New password (optional)"}
            error={formErrors.password}
          >
            <div className="relative">
              <Input
                type={showPw ? "text" : "password"}
                autoComplete="new-password"
                className="pr-10"
                placeholder={formMode === "create" ? "At least 6 characters" : "Leave blank to keep current password"}
                value={form.password}
                disabled={formLoading}
                onChange={(e) => updateForm("password", e.target.value)}
              />
              <button
                type="button"
                aria-label={showPw ? "Hide password" : "Show password"}
                onClick={() => setShowPw((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-foreground"
              >
                {showPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </Field>

          <Field label="Confirm password" error={formErrors.confirm_password}>
            <Input
              type={showPw ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter password"
              value={form.confirm_password}
              disabled={formLoading}
              onChange={(e) => updateForm("confirm_password", e.target.value)}
            />
          </Field>
        </form>
      </Modal>

      <Modal
        open={adjOpen && !!detail}
        onClose={closeAdjust}
        title={adjStep === "form" ? "Adjust wallet" : "Review adjustment"}
        description={
          detail
            ? `${detail.name || detail.mobile} · balance ${inr(balanceNow)}`
            : undefined
        }
        footer={
          adjStep === "form" ? (
            <>
              <Button variant="outline" className="flex-1" onClick={closeAdjust}>
                Cancel
              </Button>
              <Button
                className="flex-1"
                disabled={!adjValid}
                onClick={() => setAdjStep("confirm")}
              >
                Review
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                className="flex-1"
                disabled={adjustmentLoading}
                onClick={() => setAdjStep("form")}
              >
                Back
              </Button>
              <Button
                className="flex-1"
                variant={isCredit ? "primary" : "dangerSolid"}
                loading={adjustmentLoading}
                disabled={adjustmentLoading || !adjValid}
                onClick={submitAdjust}
              >
                {isCredit ? "Credit" : "Debit"} {inr(adjAmount)}
              </Button>
            </>
          )
        }
      >
        {detail && (
          <>
            {adjStep === "form" ? (
              <div key="form" className="animate-fade-up space-y-5">
                {adjError && (
                  <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
                    {adjError}
                  </p>
                )}

                {/* direction */}
                <div
                  role="radiogroup"
                  aria-label="Adjustment type"
                  className="grid grid-cols-2 gap-1 rounded-2xl bg-elevated p-1 ring-1 ring-border/60"
                >
                  {(["credit", "debit"] as const).map((d) => {
                    const on = adj.direction === d;
                    const Icon = d === "credit" ? ArrowDownToLine : ArrowUpFromLine;

                    return (
                      <button
                        key={d}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => {
                          setAdj((p) => ({ ...p, direction: d }));
                          setAdjError("");
                        }}
                        className={cn(
                          "relative flex items-center justify-center rounded-xl py-2.5 text-sm font-semibold transition-colors active:scale-[0.98]",
                          on
                            ? d === "credit"
                              ? "text-primary"
                              : "text-danger"
                            : "text-muted hover:text-foreground"
                        )}
                      >
                        <span className="relative inline-flex items-center gap-2">
                          <Icon
                            className={cn(
                              "relative flex items-center justify-center rounded-xl py-2.5 text-sm font-semibold ring-1 transition-colors active:scale-[0.98]",
                              on
                                ? d === "credit"
                                  ? "bg-primary/10 text-primary ring-primary/30"
                                  : "bg-danger/10 text-danger ring-danger/30"
                                : "text-muted ring-transparent hover:text-foreground"
                            )}
                          />
                          {d === "credit" ? "Credit" : "Debit"}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* amount */}
                <div>
                  <Field label="Amount" error={adjAmountErr}>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted">₹</span>
                      <Input
                        className="pl-8 tabular-nums"
                        inputMode="decimal"
                        placeholder="0.00"
                        value={adj.amount}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (/^\d{0,7}(\.\d{0,2})?$/.test(v)) {
                            setAdj((p) => ({ ...p, amount: v }));
                            setAdjError("");
                          }
                        }}
                      />
                    </div>
                  </Field>

                  <div className="mt-2 flex flex-wrap gap-2">
                    {[100, 500, 1000, 5000].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setAdj((p) => ({ ...p, amount: String(v) }))}
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-medium tabular-nums transition-all active:scale-95",
                          adj.amount === String(v)
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border hover:bg-elevated"
                        )}
                      >
                        ₹{v.toLocaleString("en-IN")}
                      </button>
                    ))}
                  </div>
                </div>

                {/* reason */}
                <div>
                  <Field
                    label="Reason"
                    helper="Recorded with the transaction for audit."
                    error={adjDescErr}
                  >
                    <textarea
                      rows={3}
                      maxLength={200}
                      value={adj.description}
                      placeholder="Why is this adjustment being made?"
                      onChange={(e) => {
                        setAdj((p) => ({ ...p, description: e.target.value }));
                        setAdjError("");
                      }}
                      className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-primary"
                    />
                  </Field>

                  <div className="mt-1 flex items-start justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {REASONS[adj.direction].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setAdj((p) => ({ ...p, description: r }))}
                          className="rounded-full bg-elevated px-2.5 py-1 text-[11px] font-medium text-muted transition-colors hover:text-foreground"
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                    <span className="shrink-0 text-[11px] tabular-nums text-muted">
                      {adj.description.length}/200
                    </span>
                  </div>
                </div>

                {/* live preview */}
                <div className="space-y-2 rounded-2xl bg-elevated p-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted">Current balance</span>
                    <span className="tabular-nums">{inr(balanceNow)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">{isCredit ? "Credit" : "Debit"}</span>
                    <span className={cn("font-medium tabular-nums", isCredit ? "text-primary" : "text-danger")}>
                      {adjAmount > 0 ? `${isCredit ? "+" : "−"}${inr(adjAmount)}` : "—"}
                    </span>
                  </div>
                  <div className="h-px bg-border" />
                  <div className="flex items-center justify-between font-semibold">
                    <span>Balance after</span>
                    <AnimatedNumber
                      value={adjAmount > 0 && !adjAmountErr ? balanceAfter : balanceNow}
                      className="text-lg"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div key="confirm" className="animate-fade-up space-y-4 text-sm">
                <div
                  className={cn(
                    "rounded-2xl p-4 text-center ring-1",
                    isCredit ? "bg-primary/10 ring-primary/20" : "bg-danger/10 ring-danger/20"
                  )}
                >
                  <p className="text-xs text-muted">{isCredit ? "Crediting" : "Debiting"}</p>
                  <p className={cn("mt-1 text-3xl font-bold tabular-nums", isCredit ? "text-primary" : "text-danger")}>
                    {inr(adjAmount)}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {isCredit ? "to" : "from"} {detail.name || detail.mobile}&apos;s wallet
                  </p>
                </div>

                <div className="space-y-3 rounded-2xl bg-elevated p-4">
                  <div className="flex justify-between gap-4">
                    <span className="text-muted">User</span>
                    <span className="text-right font-medium">{detail.name || "Unnamed user"}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted">Mobile</span>
                    <span className="font-medium tabular-nums">+91 {detail.mobile}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="shrink-0 text-muted">Reason</span>
                    <span className="min-w-0 break-words text-right font-medium">
                      {adj.description.trim()}
                    </span>
                  </div>
                  <div className="h-px bg-border" />
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted">Balance</span>
                    <span className="font-semibold tabular-nums">
                      {inr(balanceNow)} <span className="text-muted">→</span> {inr(balanceAfter)}
                    </span>
                  </div>
                </div>

                <p className="flex items-start gap-2 rounded-xl bg-warning/10 p-3 text-xs text-warning">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  This is recorded as a wallet adjustment and can&apos;t be edited. To reverse it,
                  make an opposite adjustment.
                </p>
              </div>
            )}
          </>
        )}
      </Modal>
    </div>
  );
}