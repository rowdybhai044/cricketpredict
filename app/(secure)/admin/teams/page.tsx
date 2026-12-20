"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ImagePlus,
  Info,
  Pencil,
  Plus,
  Users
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
import type {
  TeamData
} from "@/types/matches/responses";

import {
  PageHeader,
  errMsg,
  listVariants,
} from "@/components/admin/shared";
import {
  TeamFormModal,
  type TeamForm,
} from "@/components/admin/TeamFormModal";
import { EmptyState } from "@/components/common/empty-state";
import { Pagination } from "@/components/common/pagination";
import { Skeleton } from "@/components/skeletons/skeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chips } from "@/components/ui/tabs";

const LEAGUES = [
  { value: "IPL", label: "Indian Premier League" },
  { value: "WPL", label: "Women's Premier League" },
  { value: "BBL", label: "Big Bash League" },
  { value: "SA20", label: "South Africa T20 League" },
  { value: "HUNDRED", label: "The Hundred" },
  { value: "INTERNATIONAL", label: "International" },
  { value: "UNDER_19", label: "Under-19" },
];

const emptyForm: TeamForm = {
  name: "",
  short_name: "",
  league: "",
  image: null,
  existingImage: null,
  is_active: true,
};

const PAGE_SIZE = 10;

const LEAGUE_FILTERS = [
  { value: "ALL", label: "All" },
  { value: "IPL", label: "IPL" },
  { value: "WPL", label: "WPL" },
  { value: "BBL", label: "BBL" },
  { value: "SA20", label: "SA20" },
  { value: "HUNDRED", label: "The Hundred" },
  { value: "INTERNATIONAL", label: "International" },
  { value: "UNDER_19", label: "Under-19" },
];

type LeagueFilter = (typeof LEAGUE_FILTERS)[number]["value"];

export default function AdminTeams() {
  const dispatch = useAppDispatch();

  const [teams, setTeams] = useState<TeamData[]>([]);
  const [form, setForm] = useState<TeamForm | null>(null);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [league, setLeague] = useState<LeagueFilter>("ALL");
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
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(PAGE_SIZE),
    });

    if (league !== "ALL") {
      params.set("league", league);
    }

    dispatch(
      getAllTeamsAction({
        endPoint: `${TEAMS}?${params.toString()}`,
      })
    );
  }, [dispatch, page, league]);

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
    if (listData) {
      setTeams(listData.results || []);
      setTotal(listData.count || 0);
      setError("");
    }
  }, [listData]);

  useEffect(() => {
    if (listError) {
      setError(
        listErrorInfo || "Unable to fetch teams. Please try again."
      );
    }
  }, [listError, listErrorInfo]);

  useEffect(() => {
    if (!detailData?.data || !form?.id) return;

    const team = detailData.data;

    setForm({
      id: team.id,
      name: team.name,
      short_name: team.short_name,
      league: team.league,
      image: null,
      existingImage: team.image,
      is_active: team.is_active,
    });

    dispatch(clearGetTeamByIDAction());
  }, [detailData, form?.id, dispatch]);

  useEffect(() => {
    if (!detailError) return;

    toast.error(detailErrorInfo || "Unable to load team details.");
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
    if (createError) {
      toast.error(createErrorInfo || "Unable to create team.");
      dispatch(clearCreateTeamAction());
    }
  }, [createError, createErrorInfo, dispatch]);

  useEffect(() => {
    if (editError) {
      toast.error(editErrorInfo || "Unable to update team.");
      dispatch(clearEditTeamAction());
    }
  }, [editError, editErrorInfo, dispatch]);

  const openEdit = (team: TeamData) => {
    dispatch(clearGetTeamByIDAction());
    setForm({
      id: team.id,
      name: "",
      short_name: "",
      league: "",
      image: null,
      existingImage: null,
      is_active: true,
    });

    dispatch(
      getTeamByIDAction({
        endPoint: `${TEAM_BY_ID}${team.id}/`,
      })
    );
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form) return;

    const data = new FormData();

    data.append("name", form.name.trim());
    data.append("short_name", form.short_name.trim().toUpperCase());
    data.append("league", form.league);
    data.append("is_active", String(form.is_active));

    if (form.image instanceof File) {
      data.append("image", form.image);
    }

    if (form.id) {
      data.append("endPoint", `${EDIT_TEAM}${form.id}/`);
      dispatch(editTeamAction(data));
    } else {
      dispatch(createTeamAction(data));
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Teams"
        subtitle="Create and manage teams and their logos."
        action={
          <Button
            onClick={() => {
              dispatch(clearCreateTeamAction());
              dispatch(clearEditTeamAction());
              setForm({ ...emptyForm });
            }}
          >
            <Plus className="h-5 w-5" />
            Create team
          </Button>
        }
      />

      {!listLoading && !error && teams.length > 0 && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Total teams</p>
            <p className="mt-1 text-2xl font-semibold">{total}</p>
          </Card>

          <Card className="p-4">
            <p className="text-xs text-muted-foreground">
              Active on this page
            </p>
            <p className="mt-1 text-2xl font-semibold">
              {teams.filter((team) => team.is_active).length}
            </p>
          </Card>

          <Card className="col-span-2 p-4 lg:col-span-1">
            <p className="text-xs text-muted-foreground">
              Leagues on this page
            </p>
            <p className="mt-1 text-2xl font-semibold">
              {new Set(teams.map((team) => team.league)).size}
            </p>
          </Card>
        </div>
      )}

      {!listLoading && !error && (
        <Chips
          items={LEAGUE_FILTERS}
          value={league}
          onChange={(value) => {
            setLeague(value);
            setPage(1);
          }}
        />
      )}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={listLoading ? "loading" : error ? "error" : "teams"}
          variants={listVariants}
          initial="hidden"
          animate="show"
          exit={{ opacity: 0 }}
        >
          {listLoading ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-28 w-full rounded-2xl" />
              ))}
            </div>
          ) : error ? (
            <Card className="p-5">
              <EmptyState
                icon={<Info className="h-7 w-7" />}
                title="Unable to load teams"
                hint={errMsg(error, "Please try again.")}
                action={<Button onClick={fetchTeams}>Try again</Button>}
              />
            </Card>
          ) : teams.length === 0 ? (
            <Card className="p-5">
              <EmptyState
                icon={<Users className="h-7 w-7" />}
                title="No teams found"
                hint="Create your first team to get started."
                action={
                  <Button onClick={() => setForm({ ...emptyForm })}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create team
                  </Button>
                }
              />
            </Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {teams.map((team, index) => (
                <motion.div
                  key={team.id}
                  custom={index}
                  variants={listVariants}
                  className="group"
                >
                  <Card className="flex items-center gap-4 p-4 transition-colors hover:border-primary/40">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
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
                        <ImagePlus className="h-6 w-6 text-muted-foreground" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate font-semibold">
                            {team.name}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            {team.short_name}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium ${team.is_active
                            ? "bg-success/10 text-success"
                            : "bg-muted text-muted-foreground"
                            }`}
                        >
                          {team.is_active ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <p className="mt-2 truncate text-xs text-muted-foreground">
                        {LEAGUES.find((league) => league.value === team.league)
                          ?.label || team.league}
                      </p>

                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2 h-8 px-2"
                        onClick={() => openEdit(team)}
                      >
                        <Pencil className="mr-1.5 h-3.5 w-3.5" />
                        Edit team
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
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
        saving={saving || detailLoading}
        onClose={() => {
          if (saving || detailLoading) return;
          setForm(null);
        }}
        onChange={(data) =>
          setForm((current) =>
            current ? { ...current, ...data } : current
          )
        }
        onSubmit={submit}
      />
    </div>
  );
}