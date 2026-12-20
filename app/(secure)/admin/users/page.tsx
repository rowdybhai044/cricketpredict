"use client";

import { motion } from "framer-motion";
import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Eye,
  EyeOff,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  UserRound,
  Users as UsersIcon,
  Wallet,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import {
  clearCreateAdminAction,
  clearGetAllUsersAction,
  clearGetUserByIDAction,
  clearUpdateAdminAction,
  clearUserStatusAction,
  createAdminAction,
  getAllUsersAction,
  getUserByIDAction,
  updateAdminAction,
  userStatusAction,
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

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

  const typedList = listData as AdminUserListResponse | null;
  const users: AdminUser[] = typedList?.results ?? [];
  const totalCount = typedList?.count ?? 0;
  const detail: AdminUserDetail | null =
    (detailData as AdminUserDetailResponse | null)?.data ?? null;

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

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    return () => {
      dispatch(clearGetAllUsersAction());
      dispatch(clearGetUserByIDAction());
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
        {detailLoading ? (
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
    </div>
  );
}