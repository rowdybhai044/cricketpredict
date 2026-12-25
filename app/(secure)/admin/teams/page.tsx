"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  ImagePlus,
  Layers,
  Pencil,
  Plus,
  Users,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { EDIT_TEAM, TEAMS, TEAM_BY_ID } from "@/constants";
import {
  clearCreateTeamAction,
  clearEditTeamAction,
  clearGetAllTeamsAction,
  clearGetTeamByIDAction,
  createTeamAction,
  editTeamAction,
  getAllTeamsAction,
  getTeamByIDAction,
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { TeamData } from "@/types/matches/responses";

import {
  PageHeader,
  SearchInput,
  StatTile,
  errMsg,
  itemVariants,
  listVariants,
} from "@/components/admin/shared";
import {
  TeamFormModal,
  type TeamForm,
} from "@/components/admin/TeamFormModal";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Pagination } from "@/components/common/pagination";
import { Skeleton } from "@/components/skeletons/skeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;

const emptyForm: TeamForm = {
  name: "",
  short_name: "",
  category: "",
  image: null,
  existingImage: null,
  is_active: true,
};

function TeamsSkeleton() {
  return (
    <div
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">Loading teams</span>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Card key={i} className="flex items-center gap-4 p-4">
          <Skeleton className="size-16 shrink-0 rounded-2xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export default function AdminTeams() {
  const dispatch = useAppDispatch();

  const [teams, setTeams] = useState<TeamData[]>([]);
  const [form, setForm] = useState<TeamForm | null>(null);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState("");

  const [search, setSearch] = useState("");
  const [searchKey, setSearchKey] = useState(0); // remounts SearchInput when cleared

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  const clearSearch = () => {
    setSearch("");
    setSearchKey((k) => k + 1);
    setPage(1);
  };

  const [total, setTotal] = useState(0);

  const {
    loading: listLoading,
    successData: listData,
    error: listError,
    errorInfo: listErrorInfo,
  } = useAppSelector((state) => state.getAllTeamsReducer);

  const {
    loading: detailLoading,
    successData: detailData,
    error: detailError,
    errorInfo: detailErrorInfo,
  } = useAppSelector((state) => state.getTeamByIDReducer);

  const {
    loading: createLoading,
    successData: createData,
    error: createError,
    errorInfo: createErrorInfo,
  } = useAppSelector((state) => state.createTeamReducer);

  const {
    loading: editLoading,
    successData: editData,
    error: editError,
    errorInfo: editErrorInfo,
  } = useAppSelector((state) => state.editTeamReducer);

  const saving = createLoading || editLoading;

  const fetchTeams = useCallback(() => {
    setError("");

    const params = new URLSearchParams({
      page: String(page),
      page_size: String(PAGE_SIZE),
    });

    if (category.trim()) params.set("category", category.trim());
    if (search.trim()) params.set("search", search.trim());

    dispatch(getAllTeamsAction({ endPoint: `${TEAMS}?${params.toString()}` }));
  }, [dispatch, page, category, search]);

  useEffect(() => {
    fetchTeams();

    return () => {
      dispatch(clearGetAllTeamsAction());
      dispatch(clearGetTeamByIDAction());
      dispatch(clearCreateTeamAction());
      dispatch(clearEditTeamAction());
    };
  }, [dispatch, fetchTeams]);

  useEffect(() => {
    if (!listData) return;
    setTeams(listData.results || []);
    setTotal(listData.count || 0);
    setError("");
  }, [listData]);

  useEffect(() => {
    if (!listError) return;
    setError(errMsg(listErrorInfo, "Unable to fetch teams. Please try again."));
  }, [listError, listErrorInfo]);

  useEffect(() => {
    if (!detailData?.data || !form?.id) return;

    const team = detailData.data;

    setForm({
      id: team.id,
      name: team.name,
      short_name: team.short_name,
      category: team.category,
      image: null,
      existingImage: team.image,
      is_active: team.is_active,
    });

    dispatch(clearGetTeamByIDAction());
  }, [detailData, form?.id, dispatch]);

  useEffect(() => {
    if (!detailError) return;

    toast.error(errMsg(detailErrorInfo, "Unable to load team details."));
    setForm(null);
    dispatch(clearGetTeamByIDAction());
  }, [detailError, detailErrorInfo, dispatch]);

  useEffect(() => {
    if (!createData) return;

    toast.success(createData.message || "Team created successfully.");
    setForm(null);
    dispatch(clearCreateTeamAction());
    fetchTeams();
  }, [createData, dispatch, fetchTeams]);

  useEffect(() => {
    if (!editData) return;

    toast.success(editData.message || "Team updated successfully.");
    setForm(null);
    dispatch(clearEditTeamAction());
    fetchTeams();
  }, [editData, dispatch, fetchTeams]);

  useEffect(() => {
    if (!createError) return;
    toast.error(errMsg(createErrorInfo, "Unable to create team."));
    dispatch(clearCreateTeamAction());
  }, [createError, createErrorInfo, dispatch]);

  useEffect(() => {
    if (!editError) return;
    toast.error(errMsg(editErrorInfo, "Unable to update team."));
    dispatch(clearEditTeamAction());
  }, [editError, editErrorInfo, dispatch]);

  const openCreate = () => {
    dispatch(clearCreateTeamAction());
    dispatch(clearEditTeamAction());
    setForm({ ...emptyForm });
  };

  const openEdit = (team: TeamData) => {
    dispatch(clearGetTeamByIDAction());

    setForm({
      id: team.id,
      name: "",
      short_name: "",
      category: "",
      image: null,
      existingImage: null,
      is_active: true,
    });

    dispatch(getTeamByIDAction({ endPoint: `${TEAM_BY_ID}${team.id}/` }));
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form) return;

    const data = new FormData();

    data.append("name", form.name.trim());
    data.append("short_name", form.short_name.trim().toUpperCase());
    data.append("category", form.category.trim());
    data.append("is_active", String(form.is_active));

    if (form.image instanceof File) data.append("image", form.image);

    if (form.id) {
      data.append("endPoint", `${EDIT_TEAM}${form.id}/`);
      dispatch(editTeamAction(data));
    } else {
      dispatch(createTeamAction(data));
    }
  };

  const showStats = !error && teams.length > 0;
  const activeCount = teams.filter((t) => t.is_active).length;
  const categoryCount = new Set(teams.map((t) => t.category)).size;

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Teams"
        subtitle="Create and manage teams and their logos."
        action={
          <Button className="transition-transform active:scale-95" onClick={openCreate}>
            <Plus className="h-5 w-5" />
            Create team
          </Button>
        }
      />

      {showStats && (
        <motion.div
          variants={listVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 gap-3 lg:grid-cols-3"
        >
          <StatTile label={search.trim() ? "Matching teams" : "Total teams"} value={total} icon={Users} tone="bg-info/10 text-info" />
          <StatTile label="Active on this page" value={activeCount} icon={BadgeCheck} tone="bg-primary/10 text-primary" />
          <div className="col-span-2 lg:col-span-1">
            <StatTile
              label="Categories on this page"
              value={categoryCount}
              icon={Layers}
              tone="bg-warning/10 text-warning"
            />
          </div>
        </motion.div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          key={searchKey}
          className="sm:max-w-sm"
          placeholder="Search teams…"
          onSearch={handleSearch}
        />

        {search.trim() && !listLoading && !error && (
          <motion.p
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-sm text-muted"
          >
            {total} {total === 1 ? "result" : "results"} for{" "}
            <b className="text-foreground">“{search.trim()}”</b>
          </motion.p>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={listLoading ? "loading" : error ? "error" : `teams-${category}-${page}-${search}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          {listLoading ? (
            <TeamsSkeleton />
          ) : error ? (
            <Card>
              <ErrorState
                title="Unable to load teams"
                description={error}
                onRetry={fetchTeams}
              />
            </Card>
          ) : teams.length === 0 ? (
            <Card>
              <EmptyState
                icon={<Users className="h-7 w-7" />}
                title={
                  search.trim()
                    ? "No matching teams"
                    : category.trim()
                      ? "No teams in this category"
                      : "No teams yet"
                }
                hint={
                  search.trim()
                    ? "Try a different name or short name."
                    : category.trim()
                      ? "Try another category or create a new team."
                      : "Create your first team to get started."
                }
                action={
                  search.trim() ? (
                    <Button variant="outline" onClick={clearSearch}>
                      Clear search
                    </Button>
                  ) : (
                    <Button onClick={openCreate}>
                      <Plus className="h-4 w-4" />
                      Create team
                    </Button>
                  )
                }
              />
            </Card>
          ) : (
            <motion.div
              variants={listVariants}
              initial="hidden"
              animate="show"
              className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
            >
              {teams.map((team) => (
                <motion.div key={team.id} variants={itemVariants}>
                  <Card className="group relative h-full overflow-hidden p-0 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg motion-reduce:hover:translate-y-0">
                    <span
                      className={cn(
                        "block h-1 w-full",
                        team.is_active
                          ? "bg-gradient-to-r from-primary to-primary/0"
                          : "bg-border"
                      )}
                    />

                    <div className="flex items-center gap-4 p-4">
                      <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-elevated to-surface shadow-sm ring-1 ring-border transition-transform duration-300 group-hover:scale-105">
                        {team.image ? (
                          <Image
                            src={team.image}
                            alt={team.name}
                            width={64}
                            height={64}
                            unoptimized
                            className="h-full w-full object-contain p-2"
                          />
                        ) : (
                          <ImagePlus className="h-6 w-6 text-muted" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="truncate font-semibold">{team.name}</h3>
                            <p className="text-xs font-semibold tracking-wide text-muted">
                              {team.short_name}
                            </p>
                          </div>

                          <span
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold",
                              team.is_active
                                ? "bg-primary/10 text-primary"
                                : "bg-elevated text-muted"
                            )}
                          >
                            <i
                              className={cn(
                                "size-1.5 rounded-full",
                                team.is_active ? "bg-primary" : "bg-muted"
                              )}
                            />
                            {team.is_active ? "Active" : "Inactive"}
                          </span>
                        </div>

                        <p className="mt-1.5 truncate text-xs text-muted">
                          {team.category}
                        </p>

                        <Button
                          variant="ghost"
                          size="sm"
                          className="-ml-2 mt-1.5 h-8 px-2"
                          onClick={() => openEdit(team)}
                        >
                          <Pencil className="mr-1.5 h-3.5 w-3.5" />
                          Edit team
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      {!listLoading && !error && total > 0 && (
        <Pagination
          page={page}
          total={total}
          pageSize={PAGE_SIZE}
          itemLabel="teams"
          onPageChange={setPage}
        />
      )}

      <TeamFormModal
        form={form}
        saving={saving}
        loadingDetails={detailLoading}
        onClose={() => {
          if (saving || detailLoading) return;
          setForm(null);
        }}
        onChange={(data) =>
          setForm((current) => (current ? { ...current, ...data } : current))
        }
        onSubmit={submit}
      />
    </div>
  );
}