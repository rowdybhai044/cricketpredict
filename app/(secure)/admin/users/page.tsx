
"use client";

import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  UserRound,
  Users as UsersIcon,
  Wallet,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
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
  ListSkeleton,
  PageHeader,
  errMsg,
} from "@/components/admin/shared";
import { EmptyState } from "@/components/common/empty-state";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Admin_Role, RoleType, User_Role } from "@/constants";
import { formatDateTime, inr } from "@/lib/utils";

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

const PAGE_SIZE = 10;

const EMPTY_FORM: AdminForm = {
  name: "",
  mobile: "",
  date_of_birth: "",
  password: "",
  confirm_password: "",
};

export default function AdminUsers() {
  const dispatch = useAppDispatch();

  const [search, setSearch] = useState("");
  const [role, setRole] = useState<"all" | RoleType>("all");
  const [activeFilter, setActiveFilter] = useState<
    "all" | "true" | "false"
  >("all");

  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  // Admin form
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editingAdminId, setEditingAdminId] = useState<number | null>(null);
  const [form, setForm] = useState<AdminForm>(EMPTY_FORM);

  // Read super admin flag
  useEffect(() => {
    setIsSuperAdmin(
      localStorage.getItem("isSuperAdmin") === "true"
    );
  }, []);

  // Redux: user list
  const {
    loading: listLoading,
    successData: listData,
    error: listError,
    errorInfo: listErrorInfo,
  } = useAppSelector((state) => state.getAllUsersReducer);

  // Redux: user details
  const {
    loading: detailLoading,
    successData: detailData,
    error: detailError,
    errorInfo: detailErrorInfo,
  } = useAppSelector((state) => state.getUserByIDReducer);

  // Redux: account status
  const {
    loading: statusLoading,
    successData: statusData,
    error: statusError,
    errorInfo: statusErrorInfo,
  } = useAppSelector((state) => state.userStatusReducer);

  // Redux: create admin
  const {
    loading: createLoading,
    successData: createData,
    error: createError,
    errorInfo: createErrorInfo,
  } = useAppSelector((state) => state.createAdminReducer);

  // Redux: update admin
  const {
    loading: updateLoading,
    successData: updateData,
    error: updateError,
    errorInfo: updateErrorInfo,
  } = useAppSelector((state) => state.updateAdminReducer);

  const users: AdminUser[] =
    (listData as AdminUserListResponse | null)?.results ?? [];

  const detail: AdminUserDetail | null =
    (detailData as AdminUserDetailResponse | null)?.data ?? null;

  const totalCount =
    (listData as AdminUserListResponse | null)?.count ?? 0;

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  // Build list endpoint
  const listEndpoint = useMemo(() => {
    const params = new URLSearchParams();

    params.set("page", String(page));
    params.set("page_size", String(PAGE_SIZE));

    if (search.trim()) params.set("search", search.trim());
    if (role !== "all") params.set("role", role);
    if (activeFilter !== "all") {
      params.set("is_active", activeFilter);
    }

    return `/api/auth/admin/?${params.toString()}`;
  }, [page, search, role, activeFilter]);

  // Fetch users
  const fetchUsers = () => {
    dispatch(getAllUsersAction({ endPoint: listEndpoint }));
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, listEndpoint]);

  // Fetch selected user details
  useEffect(() => {
    if (!selectedId) return;

    dispatch(
      getUserByIDAction({
        endPoint: `/api/auth/admin/${selectedId}/`,
      })
    );

    return () => {
      dispatch(clearGetUserByIDAction());
    };
  }, [dispatch, selectedId]);

  // List error
  useEffect(() => {
    if (!listError) return;

    toast.error(errMsg(listErrorInfo, "Unable to fetch users."));
    dispatch(clearGetAllUsersAction());
  }, [listError, listErrorInfo, dispatch]);

  // Detail error
  useEffect(() => {
    if (!detailError) return;

    toast.error(errMsg(detailErrorInfo, "Unable to fetch user details."));
    dispatch(clearGetUserByIDAction());
  }, [detailError, detailErrorInfo, dispatch]);

  // Refresh selected account after an operation
  const refreshSelectedUser = () => {
    if (!selectedId) return;

    dispatch(
      getUserByIDAction({
        endPoint: `/api/auth/admin/${selectedId}/`,
      })
    );
  };

  // Status success
  useEffect(() => {
    if (!statusData) return;

    toast.success(
      statusData.message || "Account status updated successfully."
    );

    dispatch(clearUserStatusAction());
    fetchUsers();
    refreshSelectedUser();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusData, dispatch]);

  // Status error
  useEffect(() => {
    if (!statusError) return;

    toast.error(
      errMsg(statusErrorInfo, "Unable to update account status.")
    );

    dispatch(clearUserStatusAction());
  }, [statusError, statusErrorInfo, dispatch]);

  // Create success
  useEffect(() => {
    if (!createData) return;

    const response = createData as AdminActionResponse;

    toast.success(response.message || "Admin created successfully.");

    dispatch(clearCreateAdminAction());
    setFormOpen(false);
    setForm(EMPTY_FORM);
    setEditingAdminId(null);
    setPage(1);

    // Refresh list
    dispatch(
      getAllUsersAction({
        endPoint: `/api/auth/admin/?page=1&page_size=${PAGE_SIZE}`,
      })
    );

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createData, dispatch]);

  // Create error
  useEffect(() => {
    if (!createError) return;

    toast.error(
      errMsg(createErrorInfo, "Unable to create admin.")
    );

    dispatch(clearCreateAdminAction());
  }, [createError, createErrorInfo, dispatch]);

  // Update success
  useEffect(() => {
    if (!updateData) return;

    const response = updateData as AdminActionResponse;

    toast.success(response.message || "Admin updated successfully.");

    dispatch(clearUpdateAdminAction());
    setFormOpen(false);
    setForm(EMPTY_FORM);
    setEditingAdminId(null);

    fetchUsers();
    refreshSelectedUser();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updateData, dispatch]);

  // Update error
  useEffect(() => {
    if (!updateError) return;

    toast.error(
      errMsg(updateErrorInfo, "Unable to update admin.")
    );

    dispatch(clearUpdateAdminAction());
  }, [updateError, updateErrorInfo, dispatch]);

  // Open user details
  const openDetails = (user: AdminUser) => {
    dispatch(clearGetUserByIDAction());
    setSelectedId(user.id);
  };

  // Close user details
  const closeDetails = () => {
    setSelectedId(null);
    dispatch(clearGetUserByIDAction());
  };

  // Activate / deactivate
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

  // Open create admin form
  const openCreateForm = () => {
    if (!isSuperAdmin) return;

    dispatch(clearCreateAdminAction());
    dispatch(clearUpdateAdminAction());

    setFormMode("create");
    setEditingAdminId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  // Open edit admin form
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

    setForm({
      name: admin.name || "",
      mobile: admin.mobile || "",
      date_of_birth: admin.date_of_birth || "",
      password: "",
      confirm_password: "",
    });

    setFormOpen(true);
  };

  // Close admin form
  const closeForm = () => {
    if (createLoading || updateLoading) return;

    setFormOpen(false);
    setForm(EMPTY_FORM);
    setEditingAdminId(null);
    dispatch(clearCreateAdminAction());
    dispatch(clearUpdateAdminAction());
  };

  // Form input handler
  const updateForm = (field: keyof AdminForm, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Submit create / edit form
  const handleAdminSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!isSuperAdmin) {
      toast.error("Only super admins can manage admin accounts.");
      return;
    }

    const name = form.name.trim();
    const mobile = form.mobile.trim();
    const password = form.password;
    const confirmPassword = form.confirm_password;

    if (!name) {
      toast.error("Please enter the admin name.");
      return;
    }

    if (!mobile) {
      toast.error("Please enter the mobile number.");
      return;
    }

    if (!/^[0-9]{10,15}$/.test(mobile)) {
      toast.error("Enter a valid mobile number.");
      return;
    }

    if (formMode === "create") {
      if (password.length < 6) {
        toast.error("Password must contain at least 6 characters.");
        return;
      }

      if (password !== confirmPassword) {
        toast.error("Passwords do not match.");
        return;
      }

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

    // Password is optional when editing
    if (password || confirmPassword) {
      if (password.length < 6) {
        toast.error("Password must contain at least 6 characters.");
        return;
      }

      if (password !== confirmPassword) {
        toast.error("Passwords do not match.");
        return;
      }
    }

    dispatch(
      updateAdminAction({
        endPoint: `/api/auth/admin/admins/${editingAdminId}/`,
        name,
        mobile,
        date_of_birth: form.date_of_birth || null,
        ...(password
          ? {
            password,
            confirm_password: confirmPassword,
          }
          : {}),
      })
    );
  };

  const resetFilters = () => {
    setSearch("");
    setRole("all");
    setActiveFilter("all");
    setPage(1);
  };

  const formLoading = createLoading || updateLoading;

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Users"
        subtitle="View and manage registered users and admin accounts."
        action={
          <div className="flex flex-wrap gap-2">
            {isSuperAdmin && (
              <Button onClick={openCreateForm}>
                <Plus className="mr-2 h-4 w-4" />
                Create Admin
              </Button>
            )}

            <Button
              variant="outline"
              onClick={fetchUsers}
              disabled={listLoading}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          </div>
        }
      />

      {/* Filters */}
      <Card className="space-y-4 p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              className="pl-9"
              placeholder="Search name or mobile"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value as typeof role);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
          >
            <option value="all">All roles</option>
            <option value={User_Role}>Users</option>
            <option value={Admin_Role}>Admins</option>
          </select>

          <select
            value={activeFilter}
            onChange={(e) => {
              setActiveFilter(e.target.value as typeof activeFilter);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
          >
            <option value="all">All statuses</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted">
            {totalCount} account{totalCount !== 1 ? "s" : ""} found
          </p>

          <Button size="sm" variant="ghost" onClick={resetFilters}>
            Clear filters
          </Button>
        </div>
      </Card>

      {/* User list */}
      {listLoading ? (
        <ListSkeleton rows={PAGE_SIZE} />
      ) : users.length === 0 ? (
        <Card>
          <EmptyState
            icon={<UsersIcon className="h-7 w-7" />}
            title="No accounts found"
            hint="Try changing your search or filters."
          />
        </Card>
      ) : (
        <Card className="divide-y divide-border">
          {users.map((user) => (
            <button
              key={user.id}
              type="button"
              onClick={() => openDetails(user)}
              className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-elevated"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 font-bold uppercase text-primary">
                {user.name?.charAt(0) || user.mobile.charAt(0)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-semibold">
                    {user.name || "Unnamed user"}
                  </p>

                  {user.role === Admin_Role && (
                    <StatusBadge status="admin" />
                  )}

                  {user.is_superuser && (
                    <StatusBadge status="super admin" />
                  )}
                </div>

                <p className="mt-1 text-sm text-muted">
                  +91 {user.mobile}
                </p>

                <p className="mt-1 text-xs text-muted">
                  Joined {formatDateTime(user.date_joined)}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="font-semibold tabular-nums">
                  {inr(Number(user.wallet_balance), false)}
                </p>

                <div className="mt-1 flex justify-end">
                  <StatusBadge
                    status={user.is_active ? "active" : "inactive"}
                  />
                </div>
              </div>
            </button>
          ))}
        </Card>
      )}

      {/* Pagination */}
      {!listLoading && totalCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1 || listLoading}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Previous
            </Button>

            <Button
              size="sm"
              variant="outline"
              disabled={page >= totalPages || listLoading}
              onClick={() =>
                setPage((prev) => Math.min(totalPages, prev + 1))
              }
            >
              Next
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* User details sheet */}
      <Modal
        open={selectedId !== null}
        onClose={closeDetails}
        variant="sheet"
        title={detail ? detail.name || "User details" : "User details"}
        description={
          detail
            ? `Account ID: ${detail.id}`
            : "Loading account information..."
        }
      >
        {detailLoading ? (
          <div className="space-y-3 py-4">
            <div className="h-20 animate-pulse rounded-xl bg-elevated" />
            <div className="h-14 animate-pulse rounded-xl bg-elevated" />
            <div className="h-14 animate-pulse rounded-xl bg-elevated" />
          </div>
        ) : detail ? (
          <div className="space-y-4">
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-primary/10 p-3 text-primary">
                  <Wallet className="h-6 w-6" />
                </div>

                <div>
                  <p className="text-sm text-muted">Wallet balance</p>
                  <p className="text-2xl font-bold tabular-nums">
                    {inr(Number(detail.wallet_balance))}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="space-y-4 p-4">
              <div className="flex items-center gap-3">
                <UserRound className="h-4 w-4 text-muted" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted">Full name</p>
                  <p className="font-medium">
                    {detail.name || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted">Mobile number</p>
                  <p className="font-medium tabular-nums">
                    +91 {detail.mobile}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <CalendarDays className="h-4 w-4 text-muted" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted">Date joined</p>
                  <p className="font-medium">
                    {formatDateTime(detail.date_joined)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <CalendarDays className="h-4 w-4 text-muted" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted">Date of birth</p>
                  <p className="font-medium">
                    {detail.date_of_birth || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <span className="text-sm text-muted">Account role</span>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={detail.role} />
                  {detail.is_superuser && (
                    <StatusBadge status="super admin" />
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-muted">Account status</span>
                <StatusBadge
                  status={detail.is_active ? "active" : "inactive"}
                />
              </div>
            </Card>

            {/* Super admin controls */}
            {isSuperAdmin && (
              <Card className="space-y-3 p-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Account management</h3>
                </div>

                {detail.is_superuser ? (
                  <p className="text-sm text-muted">
                    Super admin accounts cannot be edited or have their
                    status changed.
                  </p>
                ) : (
                  <>
                    {detail.role === Admin_Role && (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => openEditForm(detail)}
                      >
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit Admin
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
          </div>
        ) : (
          <EmptyState
            icon={<UsersIcon className="h-7 w-7" />}
            title="Unable to load account"
            hint="Close this window and try again."
          />
        )}
      </Modal>

      {/* Create / Edit Admin modal */}
      <Modal
        open={formOpen}
        onClose={closeForm}
        title={formMode === "create" ? "Create Admin" : "Edit Admin"}
        description={
          formMode === "create"
            ? "Create a new regular admin account."
            : "Update this regular admin's account details."
        }
      >
        <form onSubmit={handleAdminSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="admin-name">
              Full name
            </label>
            <Input
              id="admin-name"
              placeholder="Enter admin name"
              value={form.name}
              onChange={(e) => updateForm("name", e.target.value)}
              required
              maxLength={100}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="admin-mobile">
              Mobile number
            </label>
            <Input
              id="admin-mobile"
              placeholder="Enter mobile number"
              value={form.mobile}
              onChange={(e) =>
                updateForm("mobile", e.target.value.replace(/\D/g, ""))
              }
              required
              maxLength={15}
              inputMode="numeric"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="admin-dob">
              Date of birth
            </label>
            <Input
              id="admin-dob"
              type="date"
              value={form.date_of_birth}
              onChange={(e) =>
                updateForm("date_of_birth", e.target.value)
              }
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="admin-password">
              {formMode === "create"
                ? "Password"
                : "New password (optional)"}
            </label>
            <Input
              id="admin-password"
              type="password"
              placeholder={
                formMode === "create"
                  ? "Enter password"
                  : "Leave blank to keep current password"
              }
              value={form.password}
              onChange={(e) => updateForm("password", e.target.value)}
              required={formMode === "create"}
              minLength={6}
              autoComplete="new-password"
            />
          </div>

          <div className="space-y-1.5">
            <label
              className="text-sm font-medium"
              htmlFor="admin-confirm-password"
            >
              Confirm password
            </label>
            <Input
              id="admin-confirm-password"
              type="password"
              placeholder="Confirm password"
              value={form.confirm_password}
              onChange={(e) =>
                updateForm("confirm_password", e.target.value)
              }
              required={formMode === "create" || !!form.password}
              minLength={6}
              autoComplete="new-password"
            />
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={closeForm}
              disabled={formLoading}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              loading={formLoading}
              disabled={formLoading || !isSuperAdmin}
            >
              <Save className="mr-2 h-4 w-4" />
              {formMode === "create" ? "Create Admin" : "Save Changes"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
