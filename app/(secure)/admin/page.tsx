"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  CheckCircle2,
  RefreshCw,
  Scale,
  ShieldCheck,
  Target,
  TrendingDown,
  TrendingUp,
  Trophy,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { ADMIN_DASHBOARD } from "@/constants";
import { cn, formatDateTime, inr } from "@/lib/utils";
import { adminDashboardAction } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { AdminDashboardResponse } from "@/types/auth/responses";

import {
  AnimatedNumber,
  AreaChart,
  BarChart,
  BreakdownList,
  ChartCard,
  compactINR,
  DonutChart,
  Sparkline,
  SplitBar,
  TONE,
  TONE_BG,
  type Series,
  type Tone,
} from "@/components/admin/charts";
import { errMsg, StatTile } from "@/components/admin/shared";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Skeleton } from "@/components/skeletons/skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chips, Tabs } from "@/components/ui/tabs";

type DashboardData = AdminDashboardResponse["data"];
type DashboardPeriod = "today" | "7days" | "30days" | "last_year" | "all";
type ChartTab = "cash" | "bets" | "users";
type FeedFilter = "all" | "deposit" | "withdrawal" | "bet" | "user_registration";

const PERIODS: { label: string; value: DashboardPeriod }[] = [
  { label: "Today", value: "today" },
  { label: "7 days", value: "7days" },
  { label: "30 days", value: "30days" },
  { label: "12 months", value: "last_year" },
  { label: "All time", value: "all" },
];

const ACTIVITY: Record<string, { label: string; icon: React.ElementType; tone: Tone }> = {
  deposit: { label: "Deposit", icon: ArrowDownToLine, tone: "info" },
  withdrawal: { label: "Withdrawal", icon: ArrowUpFromLine, tone: "warning" },
  bet: { label: "Bet placed", icon: Target, tone: "primary" },
  user_registration: { label: "New registration", icon: UserPlus, tone: "accent" },
};

/* -------------------------------- helpers -------------------------------- */

const num = (v: unknown) => Number(v || 0);
const money = (v: unknown) => inr(num(v), false);
const signedMoney = (n: number) => (n < 0 ? "-" : "") + inr(Math.abs(n), false);
const percent = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 1000) / 10 : 0);

type Point = { date: string; amount?: string; count?: number };

function merge(
  sources: {
    id: string;
    label: string;
    tone: Tone;
    kind: "amount" | "count";
    points: Point[];
  }[]
): { labels: string[]; series: Series[] } {
  const labels = Array.from(
    new Set(sources.flatMap((s) => s.points.map((p) => p.date)))
  ).sort();

  return {
    labels,
    series: sources.map((s) => {
      const map = new Map(
        s.points.map((p) => [p.date, s.kind === "amount" ? num(p.amount) : num(p.count)])
      );
      return {
        id: s.id,
        label: s.label,
        tone: s.tone,
        values: labels.map((d) => map.get(d) ?? 0),
      };
    }),
  };
}

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

/* ------------------------------- components ------------------------------- */

function Reveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function SectionTitle({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
    </div>
  );
}

function Kpi({
  label,
  value,
  format,
  icon: Icon,
  tone,
  hint,
  spark,
  href,
}: {
  label: string;
  value: number;
  format?: (n: number) => string;
  icon: React.ElementType;
  tone: Tone;
  hint?: string;
  spark?: number[];
  href?: string;
}) {
  const body = (
    <Card className="group relative h-full overflow-hidden p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg motion-reduce:hover:translate-y-0">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full opacity-20 blur-2xl transition-opacity group-hover:opacity-40"
        style={{ background: TONE[tone] }}
      />

      <div className="relative flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{label}</p>
        <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", TONE_BG[tone])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <p className="relative mt-3 text-2xl font-bold tabular-nums">
        <AnimatedNumber value={value} format={format} />
      </p>

      {hint && <p className="relative mt-1 text-xs text-muted">{hint}</p>}

      {spark && spark.length > 1 && (
        <Sparkline values={spark} tone={tone} className="relative mt-3" />
      )}
    </Card>
  );

  return href ? (
    <Link href={href} className="block h-full">
      {body}
    </Link>
  ) : (
    body
  );
}

function AttentionCard({
  href,
  icon: Icon,
  label,
  count,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  count: number;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-2xl border border-warning/30 bg-warning/10 p-4 transition-all hover:-translate-y-0.5 hover:shadow-md motion-reduce:hover:translate-y-0"
    >
      <span className="relative flex size-11 shrink-0 items-center justify-center rounded-xl bg-warning/15 text-warning">
        <Icon className="h-5 w-5" />
        <span className="absolute -right-1 -top-1 flex size-3">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-warning opacity-75" />
          <span className="relative inline-flex size-3 rounded-full bg-warning" />
        </span>
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">
          {count} {label}
        </p>
        <p className="text-xs text-muted">Waiting for review</p>
      </div>

      <ArrowRight className="h-4 w-4 text-warning transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-busy="true">
      <span className="sr-only">Loading dashboard</span>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Card key={i} className="space-y-3 p-4">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="size-10 rounded-xl" />
            </div>
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-10 w-full" />
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="space-y-4 p-5 lg:col-span-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-56 w-full rounded-xl" />
        </Card>
        <Card className="space-y-4 p-5">
          <Skeleton className="h-5 w-32" />
          <Skeleton variant="circle" className="mx-auto size-40" />
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Card key={i} className="space-y-4 p-5">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------- page ---------------------------------- */

export default function Dashboard() {
  const dispatch = useAppDispatch();

  const [period, setPeriod] = useState<DashboardPeriod>("last_year");
  const [chartTab, setChartTab] = useState<ChartTab>("cash");
  const [feed, setFeed] = useState<FeedFilter>("all");

  const {
    loading,
    successData,
    error,
    errorInfo,
  } = useAppSelector((state) => state.adminDashboardReducer);

  const fetchDashboard = useCallback(() => {
    dispatch(adminDashboardAction({ endPoint: `${ADMIN_DASHBOARD}?period=${period}` }));
  }, [dispatch, period]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const data: DashboardData | undefined = (successData as AdminDashboardResponse | null)?.data;

  const charts = useMemo(() => {
    if (!data) return null;
    return {
      cash: merge([
        { id: "dep", label: "Deposits", tone: "info", kind: "amount", points: data.charts.deposits },
        { id: "wd", label: "Withdrawals", tone: "warning", kind: "amount", points: data.charts.withdrawals },
      ]),
      bets: merge([
        { id: "stake", label: "Bet stakes", tone: "primary", kind: "amount", points: data.charts.bets },
      ]),
      users: merge([
        { id: "reg", label: "Registrations", tone: "accent", kind: "count", points: data.charts.registrations },
      ]),
    };
  }, [data]);

  const activity = useMemo(
    () =>
      (data?.recent_activity ?? []).filter((a) => feed === "all" || a.type === feed),
    [data, feed]
  );

  const initialLoad = !data && !error;
  const hasChartData = (c: { series: Series[] }) =>
    c.series.some((s) => s.values.some((v) => v > 0));

  const periodLabel = PERIODS.find((p) => p.value === period)?.label ?? "";

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            {data ? (
              <>
                {data.filters.start_date || "Beginning"} – {data.filters.end_date || "Present"}
                {loading && " · Updating…"}
              </>
            ) : (
              "Overview of your TossWin platform."
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Chips<DashboardPeriod>
            value={period}
            onChange={setPeriod}
            items={PERIODS}
          />
          <Button variant="outline" size="sm" onClick={fetchDashboard} disabled={loading}>
            <RefreshCw className={cn("mr-2 h-4 w-4", loading && "animate-spin")} />
            Refresh
          </Button>
        </div>
      </motion.div>

      {initialLoad ? (
        <DashboardSkeleton />
      ) : error && !data ? (
        <Card>
          <ErrorState
            title="Unable to load dashboard"
            description={errMsg(errorInfo, "Something went wrong.")}
            onRetry={fetchDashboard}
            retrying={loading}
          />
        </Card>
      ) : data && charts ? (
        <div className={cn("space-y-6 transition-opacity", loading && "opacity-70")}>
          {/* Refresh failed but we still have data */}
          {error && (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-2.5 text-sm">
              <span className="text-danger">
                {errMsg(errorInfo, "Couldn't refresh. Showing the last loaded data.")}
              </span>
              <button type="button" onClick={fetchDashboard} className="font-semibold text-primary">
                Retry
              </button>
            </div>
          )}

          {/* Needs attention */}
          <Reveal>
            {data.overview.current.pending_deposits + data.overview.current.pending_withdrawals > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {data.overview.current.pending_deposits > 0 && (
                  <AttentionCard
                    href="/admin/deposits"
                    icon={ArrowDownToLine}
                    label={data.overview.current.pending_deposits === 1 ? "pending deposit" : "pending deposits"}
                    count={data.overview.current.pending_deposits}
                  />
                )}
                {data.overview.current.pending_withdrawals > 0 && (
                  <AttentionCard
                    href="/admin/withdrawals"
                    icon={ArrowUpFromLine}
                    label={data.overview.current.pending_withdrawals === 1 ? "pending withdrawal" : "pending withdrawals"}
                    count={data.overview.current.pending_withdrawals}
                  />
                )}
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 text-sm font-medium text-primary">
                <CheckCircle2 className="h-4 w-4" />
                All caught up. No pending deposits or withdrawals.
              </div>
            )}
          </Reveal>

          {/* KPIs */}
          <Reveal>
            <section>
              <SectionTitle title="Financial overview" description={`Money in and out · ${periodLabel}`} />
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Kpi
                  label="Wallet balance"
                  value={num(data.overview.lifetime.total_wallet_balance)}
                  format={(n) => inr(Math.round(n), false)}
                  icon={Wallet}
                  tone="primary"
                  hint="Held across all players"
                />
                <Kpi
                  label="Deposits approved"
                  value={num(data.overview.selected_period.deposits_approved_amount)}
                  format={(n) => inr(Math.round(n), false)}
                  icon={ArrowDownToLine}
                  tone="info"
                  hint={`${data.deposits.selected_period.approved} approved requests`}
                  spark={charts.cash.series[0].values}
                  href="/admin/deposits"
                />
                <Kpi
                  label="Withdrawals paid"
                  value={num(data.overview.selected_period.withdrawals_paid_amount)}
                  format={(n) => inr(Math.round(n), false)}
                  icon={ArrowUpFromLine}
                  tone="warning"
                  hint={`${data.withdrawals.selected_period.paid} paid requests`}
                  spark={charts.cash.series[1].values}
                  href="/admin/withdrawals"
                />
                {(() => {
                  const net =
                    num(data.overview.selected_period.deposits_approved_amount) -
                    num(data.overview.selected_period.withdrawals_paid_amount);
                  return (
                    <Kpi
                      label="Net cash flow"
                      value={net}
                      format={(n) => signedMoney(Math.round(n))}
                      icon={net >= 0 ? TrendingUp : TrendingDown}
                      tone={net >= 0 ? "primary" : "danger"}
                      hint="Deposits minus withdrawals"
                    />
                  );
                })()}
              </div>
            </section>
          </Reveal>

          <Reveal>
            <section>
              <SectionTitle title="Betting & growth" description={`Activity · ${periodLabel}`} />
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Kpi
                  label="Bet stakes"
                  value={num(data.bets.selected_period.total_stake)}
                  format={(n) => inr(Math.round(n), false)}
                  icon={Target}
                  tone="info"
                  hint={`${data.bets.selected_period.total_bets} bets placed`}
                  spark={charts.bets.series[0].values}
                />
                <Kpi
                  label="Stakes minus payouts"
                  value={num(data.bets.selected_period.total_stake) - num(data.bets.selected_period.total_winning_payout)}
                  format={(n) => signedMoney(Math.round(n))}
                  icon={Scale}
                  tone="accent"
                  hint="Before pending bets & refunds"
                />
                <Kpi
                  label="New users"
                  value={num(data.overview.selected_period.new_users)}
                  icon={UserPlus}
                  tone="primary"
                  hint={`${data.overview.lifetime.total_users} total users`}
                  spark={charts.users.series[0].values}
                  href="/admin/users"
                />
                <Kpi
                  label="Win rate"
                  value={percent(num(data.bets.selected_period.won), num(data.bets.selected_period.won) + num(data.bets.selected_period.lost))}
                  format={(n) => `${n.toFixed(1)}%`}
                  icon={Trophy}
                  tone="warning"
                  hint={`${data.bets.selected_period.won} won · ${data.bets.selected_period.lost} lost`}
                />
              </div>
            </section>
          </Reveal>

          {/* Main chart + bet outcomes */}
          <Reveal>
            <div className="grid gap-4 lg:grid-cols-3">
              <ChartCard
                className="lg:col-span-2"
                title="Trends"
                subtitle="Hover the chart for exact values. Tap a legend chip to hide a series."
                action={
                  <div className="w-full max-w-xs sm:w-auto">
                    <Tabs<ChartTab>
                      id="dash-chart"
                      value={chartTab}
                      onChange={setChartTab}
                      tabs={[
                        { value: "cash", label: "Cash flow" },
                        { value: "bets", label: "Stakes" },
                        { value: "users", label: "Users" },
                      ]}
                    />
                  </div>
                }
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={chartTab}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {!hasChartData(charts[chartTab]) ? (
                      <EmptyState
                        size="sm"
                        icon={<Activity className="h-5 w-5" />}
                        title="No activity in this period"
                        hint="Try a longer date range."
                      />
                    ) : chartTab === "users" ? (
                      <>
                        <div className="mb-4 flex items-center gap-2 text-sm">
                          <span className="font-semibold tabular-nums">
                            {sum(charts.users.series[0].values)}
                          </span>
                          <span className="text-muted">new registrations</span>
                        </div>
                        <BarChart
                          labels={charts.users.labels}
                          values={charts.users.series[0].values}
                          tone="accent"
                        />
                      </>
                    ) : (
                      <AreaChart
                        labels={charts[chartTab].labels}
                        series={charts[chartTab].series}
                        format={(n) => inr(Math.round(n), false)}
                        axisFormat={compactINR}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </ChartCard>

              <ChartCard title="Bet outcomes" subtitle={periodLabel}>
                {num(data.bets.selected_period.total_bets) === 0 ? (
                  <EmptyState size="sm" icon={<Target className="h-5 w-5" />} title="No bets yet" hint="Bets placed in this period will appear here." />
                ) : (
                  <DonutChart
                    centerValue={<AnimatedNumber value={num(data.bets.selected_period.total_bets)} />}
                    centerLabel="bets"
                    segments={[
                      { label: "Won", value: num(data.bets.selected_period.won), tone: "primary" },
                      { label: "Lost", value: num(data.bets.selected_period.lost), tone: "danger" },
                      { label: "Pending", value: num(data.bets.selected_period.pending), tone: "warning" },
                      { label: "Refunded", value: num(data.bets.selected_period.refunded), tone: "info" },
                    ]}
                  />
                )}

                <div className="mt-5 grid grid-cols-2 gap-2 border-t border-border pt-4 text-sm">
                  <div>
                    <p className="text-xs text-muted">Total stake</p>
                    <p className="font-semibold tabular-nums">{money(data.bets.selected_period.total_stake)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted">Winning payouts</p>
                    <p className="font-semibold tabular-nums">{money(data.bets.selected_period.total_winning_payout)}</p>
                  </div>
                </div>
              </ChartCard>
            </div>
          </Reveal>

          {/* Platform health */}
          <Reveal>
            <section>
              <SectionTitle title="Platform health" description="Current status, independent of the selected period." />

              <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatTile label="Total users" value={num(data.overview.lifetime.total_users)} icon={Users} tone="bg-info/10 text-info" />
                <StatTile label="Total admins" value={num(data.overview.lifetime.total_admins)} icon={ShieldCheck} tone="bg-accent/10 text-accent" />
                <StatTile label="Total matches" value={num(data.overview.lifetime.total_matches)} icon={Trophy} tone="bg-warning/10 text-warning" />
                <StatTile label="Total bets" value={num(data.overview.lifetime.total_bets)} icon={Target} tone="bg-primary/10 text-primary" />
              </div>

              <div className="grid gap-4 lg:grid-cols-3">
                <ChartCard
                  title="Matches"
                  action={
                    num(data.overview.current.live_matches) > 0 ? (
                      <Link href="/admin/matches" className="inline-flex items-center gap-1.5 rounded-full bg-danger/10 px-2.5 py-1 text-xs font-semibold text-danger">
                        <span className="relative flex size-2">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-danger opacity-75" />
                          <span className="relative inline-flex size-2 rounded-full bg-danger" />
                        </span>
                        {data.overview.current.live_matches} live
                      </Link>
                    ) : undefined
                  }
                >
                  <DonutChart
                    centerValue={<AnimatedNumber value={num(data.matches.lifetime.total_matches)} />}
                    centerLabel="matches"
                    segments={[
                      { label: "Upcoming", value: num(data.matches.current.upcoming), tone: "info" },
                      { label: "Live", value: num(data.matches.current.live), tone: "danger" },
                      { label: "Bet closed", value: num(data.matches.current.bet_closed), tone: "warning" },
                      { label: "Completed", value: num(data.matches.lifetime.completed), tone: "primary" },
                      { label: "Cancelled", value: num(data.matches.lifetime.cancelled), tone: "muted" },
                    ]}
                  />
                </ChartCard>

                <ChartCard title="User base">
                  <DonutChart
                    centerValue={<AnimatedNumber value={num(data.users.lifetime.total_users)} />}
                    centerLabel="users"
                    segments={[
                      { label: "Active", value: num(data.users.lifetime.active_users), tone: "primary" },
                      { label: "Inactive", value: num(data.users.lifetime.inactive_users), tone: "muted" },
                    ]}
                  />
                  <div className="mt-5 grid grid-cols-2 gap-2 border-t border-border pt-4 text-sm">
                    <div>
                      <p className="text-xs text-muted">Regular admins</p>
                      <p className="font-semibold tabular-nums">{data.users.lifetime.regular_admins}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted">Super admins</p>
                      <p className="font-semibold tabular-nums">{data.users.lifetime.super_admins}</p>
                    </div>
                  </div>
                </ChartCard>

                <ChartCard title="Request pipeline" subtitle={periodLabel}>
                  <div className="space-y-6">
                    <SplitBar
                      title="Deposits"
                      segments={[
                        { label: "Approved", value: num(data.deposits.selected_period.approved), tone: "primary" },
                        { label: "Pending", value: num(data.deposits.selected_period.pending), tone: "warning" },
                        { label: "Rejected", value: num(data.deposits.selected_period.rejected), tone: "danger" },
                      ]}
                      footer={<>Approved amount <b className="text-foreground">{money(data.deposits.selected_period.total_approved_amount)}</b></>}
                    />
                    <SplitBar
                      title="Withdrawals"
                      segments={[
                        { label: "Paid", value: num(data.withdrawals.selected_period.paid), tone: "primary" },
                        { label: "Pending", value: num(data.withdrawals.selected_period.pending), tone: "warning" },
                        { label: "Rejected", value: num(data.withdrawals.selected_period.rejected), tone: "danger" },
                      ]}
                      footer={<>Paid amount <b className="text-foreground">{money(data.withdrawals.selected_period.total_paid_amount)}</b></>}
                    />
                  </div>
                </ChartCard>
              </div>
            </section>
          </Reveal>

          {/* Wallet flow */}
          <Reveal>
            {(() => {
              const w = data.wallet.selected_period;
              const credits = num(w.total_credits);
              const debits = num(w.total_debits);
              const net = credits - debits;

              return (
                <ChartCard
                  title="Wallet flow"
                  subtitle={`Where player money came from and went · ${periodLabel}`}
                  action={
                    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold", net >= 0 ? "bg-primary/10 text-primary" : "bg-danger/10 text-danger")}>
                      {net >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                      Net {signedMoney(net)}
                    </span>
                  }
                >
                  <div className="grid gap-8 md:grid-cols-2">
                    <div>
                      <div className="mb-4 flex items-baseline justify-between">
                        <p className="text-sm font-semibold">Credits</p>
                        <p className="font-bold tabular-nums text-primary">{money(credits)}</p>
                      </div>
                      <BreakdownList
                        format={(n) => inr(n, false)}
                        items={[
                          { label: "Deposits", value: num(w.deposit_credits), tone: "info" },
                          { label: "Winnings", value: num(w.winnings_credits), tone: "primary" },
                          { label: "Bet refunds", value: num(w.bet_refund_credits), tone: "accent" },
                          { label: "Withdrawal refunds", value: num(w.withdrawal_refund_credits), tone: "warning" },
                          { label: "Adjustments", value: num(w.adjustment_credits), tone: "muted" },
                        ]}
                      />
                    </div>

                    <div>
                      <div className="mb-4 flex items-baseline justify-between">
                        <p className="text-sm font-semibold">Debits</p>
                        <p className="font-bold tabular-nums text-danger">{money(debits)}</p>
                      </div>
                      <BreakdownList
                        format={(n) => inr(n, false)}
                        items={[
                          { label: "Bets placed", value: num(w.bet_debits), tone: "danger" },
                          { label: "Withdrawals", value: num(w.withdrawal_debits), tone: "warning" },
                          { label: "Adjustments", value: num(w.adjustment_debits), tone: "muted" },
                        ]}
                      />
                    </div>
                  </div>
                </ChartCard>
              );
            })()}
          </Reveal>

          {/* Recent activity */}
          <Reveal>
            <section>
              <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                <SectionTitle
                  title="Recent activity"
                  description="Latest registrations, deposits, withdrawals and bets."
                />
                <Chips<FeedFilter>
                  value={feed}
                  onChange={setFeed}
                  items={[
                    { value: "all", label: "All" },
                    { value: "deposit", label: "Deposits" },
                    { value: "withdrawal", label: "Withdrawals" },
                    { value: "bet", label: "Bets" },
                    { value: "user_registration", label: "Sign-ups" },
                  ]}
                />
              </div>

              <Card className="overflow-hidden p-0">
                {activity.length === 0 ? (
                  <EmptyState
                    size="sm"
                    icon={<Activity className="h-5 w-5" />}
                    title="No recent activity"
                    hint={feed === "all" ? "New activity will show up here." : "Nothing of this type yet."}
                  />
                ) : (
                  <motion.ul
                    key={feed}
                    initial="hidden"
                    animate="show"
                    variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }}
                    className="divide-y divide-border"
                  >
                    {activity.map((a, i) => {
                      const meta = ACTIVITY[a.type] ?? ACTIVITY.user_registration;
                      const Icon = meta.icon;

                      return (
                        <motion.li
                          key={`${a.type}-${a.user_id}-${a.timestamp}-${i}`}
                          variants={{
                            hidden: { opacity: 0, x: -10 },
                            show: { opacity: 1, x: 0, transition: { duration: 0.25 } },
                          }}
                          className="flex items-center gap-3 p-4 transition-colors hover:bg-elevated/60"
                        >
                          <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", TONE_BG[meta.tone])}>
                            <Icon className="h-4 w-4" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">{a.user_name}</p>
                            <p className="truncate text-xs text-muted">
                              {a.user_mobile} · {meta.label}
                            </p>
                            <p className="mt-0.5 text-xs text-muted">{formatDateTime(a.timestamp)}</p>
                          </div>

                          <div className="shrink-0 space-y-1.5 text-right">
                            {a.amount != null && (
                              <p className="text-sm font-semibold tabular-nums">{money(a.amount)}</p>
                            )}
                            <StatusBadge status={a.status} />
                          </div>
                        </motion.li>
                      );
                    })}
                  </motion.ul>
                )}
              </Card>
            </section>
          </Reveal>
        </div>
      ) : null}
    </div>
  );
}