
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  ShieldCheck,
  Trophy,
  Target,
  Wallet,
  ArrowDownToLine,
  ArrowUpFromLine,
  Activity,
  RefreshCw,
  CalendarDays,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { adminDashboardAction } from "@/store/actions";
import { ADMIN_DASHBOARD } from "@/constants";
import { formatDateTime, inr } from "@/lib/utils";
import type { AdminDashboardResponse } from "@/types/auth/responses";

type DashboardData = AdminDashboardResponse["data"];

type DashboardPeriod = "today" | "7days" | "30days" | "last_year" | "all";

const periodOptions: { label: string; value: DashboardPeriod }[] = [
  { label: "Today", value: "today" },
  { label: "Last 7 days", value: "7days" },
  { label: "Last 30 days", value: "30days" },
  { label: "Last 12 months", value: "last_year" },
  { label: "All time", value: "all" },
];

function money(value: string | number | null | undefined) {
  return inr(Number(value || 0), false);
}

function StatCard({
  label,
  value,
  icon: Icon,
  href,
  description,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  href?: string;
  description?: string;
}) {
  const content = (
    <Card className="h-full p-4 transition-colors hover:bg-elevated">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{label}</p>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold tabular-nums">{value}</p>
      {description && (
        <p className="mt-1 text-xs text-muted">{description}</p>
      )}
    </Card>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}

function SectionTitle({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      {description && (
        <p className="mt-1 text-sm text-muted">{description}</p>
      )}
    </div>
  );
}

function ChartPanel({
  title,
  data,
  format = "count",
}: {
  title: string;
  data: Array<{
    date: string;
    amount?: string;
    count?: number;
  }>;
  format?: "count" | "currency";
}) {
  const values = data.map((item) =>
    format === "currency"
      ? Number(item.amount || 0)
      : Number(item.count || 0)
  );

  const max = Math.max(...values, 1);

  const formatDate = (date: string) => {
    const parsed = new Date(`${date}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN", {
      month: "short",
      year: "2-digit",
    });
  };

  return (
    <Card className="min-w-0 p-4">
      <h3 className="mb-5 font-semibold">{title}</h3>

      {data.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted">
          No chart data available.
        </p>
      ) : (
        <>
          <div className="flex h-48 items-end gap-1 overflow-x-auto border-b border-border pb-2">
            {data.map((item, index) => {
              const value = values[index];
              const height = value > 0 ? Math.max((value / max) * 100, 3) : 1;

              return (
                <div
                  key={`${item.date}-${index}`}
                  className="group flex h-full min-w-5 flex-1 flex-col items-center justify-end"
                  title={`${formatDate(item.date)}: ${format === "currency"
                      ? money(item.amount)
                      : value
                    }`}
                >
                  <div className="mb-1 hidden text-[10px] text-muted group-hover:block">
                    {format === "currency" ? money(item.amount) : value}
                  </div>
                  <div
                    className="w-full max-w-8 rounded-t bg-primary/80 transition-colors group-hover:bg-primary"
                    style={{ height: `${height}%` }}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-2 flex justify-between gap-2 text-[10px] text-muted">
            <span>{formatDate(data[0].date)}</span>
            {data.length > 2 && (
              <span>{formatDate(data[Math.floor(data.length / 2)].date)}</span>
            )}
            <span>{formatDate(data[data.length - 1].date)}</span>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs text-muted">
              {format === "currency" ? "Total amount" : "Total"}
            </span>
            <span className="font-semibold tabular-nums">
              {format === "currency"
                ? money(values.reduce((sum, value) => sum + value, 0))
                : values.reduce((sum, value) => sum + value, 0)}
            </span>
          </div>
        </>
      )}
    </Card>
  );
}

export default function Dashboard() {
  const dispatch = useAppDispatch();

  const [period, setPeriod] = useState<DashboardPeriod>("last_year");

  const {
    loading: dashboardLoading,
    successData: dashboardData,
    error: dashboardError,
    errorInfo: dashboardErrorInfo,
  } = useAppSelector((state) => state.adminDashboardReducer);

  useEffect(() => {
    dispatch(
      adminDashboardAction({
        endPoint: `${ADMIN_DASHBOARD}?period=${period}`,
      })
    );
  }, [dispatch, period]);

  const response = dashboardData as AdminDashboardResponse | null;
  const data: DashboardData | undefined = response?.data;

  const refresh = () => {
    dispatch(
      adminDashboardAction({
        endPoint: `${ADMIN_DASHBOARD}?period=${period}`,
      })
    );
  };

  const activityLabel: Record<string, string> = {
    user_registration: "New registration",
    deposit: "Deposit",
    withdrawal: "Withdrawal",
    bet: "Bet placed",
  };

  return (
    <div className="space-y-6">
      {/* Header and filter */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            Overview of your TossWin platform.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-border px-3">
            <CalendarDays className="h-4 w-4 text-muted" />
            <select
              value={period}
              onChange={(event) =>
                setPeriod(event.target.value as DashboardPeriod)
              }
              className="h-10 bg-transparent text-sm outline-none"
              disabled={dashboardLoading}
            >
              {periodOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={refresh}
            disabled={dashboardLoading}
            className="flex h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm transition-colors hover:bg-elevated disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${dashboardLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Loading */}
      {dashboardLoading && !data && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Card key={index} className="h-32 animate-pulse bg-elevated" />
          ))}
        </div>
      )}

      {/* Error */}
      {dashboardError && !data && (
        <Card className="p-6 text-center">
          <p className="font-semibold text-destructive">
            Unable to load dashboard
          </p>
          <p className="mt-2 text-sm text-muted">
            {String(dashboardErrorInfo || "Something went wrong.")}
          </p>
          <button
            type="button"
            onClick={refresh}
            className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
          >
            Try again
          </button>
        </Card>
      )}

      {data && (
        <>
          {/* Filter dates */}
          <p className="text-xs text-muted">
            Showing data from{" "}
            <span className="font-medium text-foreground">
              {data.filters.start_date || "Beginning"}
            </span>{" "}
            to{" "}
            <span className="font-medium text-foreground">
              {data.filters.end_date || "Present"}
            </span>
            {dashboardLoading && " · Updating..."}
          </p>

          {/* Overview */}
          <section>
            <SectionTitle
              title="Platform overview"
              description="Lifetime totals and current platform status."
            />

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard
                label="Total users"
                value={data.overview.lifetime.total_users}
                icon={Users}
                href="/admin/users"
                description={`${data.users.lifetime.active_users} active users`}
              />
              <StatCard
                label="Total admins"
                value={data.overview.lifetime.total_admins}
                icon={ShieldCheck}
                description={`${data.users.lifetime.super_admins} super admins`}
              />
              <StatCard
                label="Total matches"
                value={data.overview.lifetime.total_matches}
                icon={Trophy}
                href="/admin/matches"
                description={`${data.overview.current.live_matches} live now`}
              />
              <StatCard
                label="Total bets"
                value={data.overview.lifetime.total_bets}
                icon={Target}
                description={`${data.bets.lifetime.pending} pending bets`}
              />
              <StatCard
                label="Wallet balance"
                value={money(data.overview.lifetime.total_wallet_balance)}
                icon={Wallet}
                description="Current player wallet balance"
              />
              <StatCard
                label="New users"
                value={data.overview.selected_period.new_users}
                icon={Users}
                description="Selected period"
              />
              <StatCard
                label="Deposits approved"
                value={money(data.overview.selected_period.deposits_approved_amount)}
                icon={ArrowDownToLine}
                href="/admin/deposits"
                description="Selected period"
              />
              <StatCard
                label="Withdrawals paid"
                value={money(data.overview.selected_period.withdrawals_paid_amount)}
                icon={ArrowUpFromLine}
                href="/admin/withdrawals"
                description="Selected period"
              />
            </div>
          </section>

          {/* Current status */}
          <section>
            <SectionTitle
              title="Current status"
              description="Live operational counts, independent of the selected period."
            />

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard
                label="Active users"
                value={data.overview.current.active_users}
                icon={Users}
                href="/admin/users"
              />
              <StatCard
                label="Live matches"
                value={data.overview.current.live_matches}
                icon={Activity}
                href="/admin/matches"
              />
              <StatCard
                label="Pending deposits"
                value={data.overview.current.pending_deposits}
                icon={ArrowDownToLine}
                href="/admin/deposits"
              />
              <StatCard
                label="Pending withdrawals"
                value={data.overview.current.pending_withdrawals}
                icon={ArrowUpFromLine}
                href="/admin/withdrawals"
              />
            </div>
          </section>

          {/* Charts */}
          <section>
            <SectionTitle
              title="Analytics"
              description="Activity during the selected period."
            />

            <div className="grid gap-4 lg:grid-cols-2">
              <ChartPanel
                title="Deposits approved"
                data={data.charts.deposits}
                format="currency"
              />
              <ChartPanel
                title="Withdrawals paid"
                data={data.charts.withdrawals}
                format="currency"
              />
              <ChartPanel
                title="Bet stakes"
                data={data.charts.bets}
                format="currency"
              />
              <ChartPanel
                title="User registrations"
                data={data.charts.registrations}
                format="count"
              />
            </div>
          </section>

          {/* Detailed statistics */}
          <section>
            <SectionTitle title="Detailed statistics" />

            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="p-4">
                <h3 className="mb-4 font-semibold">Users</h3>
                <div className="space-y-3 text-sm">
                  <DetailRow label="Total users" value={data.users.lifetime.total_users} />
                  <DetailRow label="Active users" value={data.users.lifetime.active_users} />
                  <DetailRow label="Inactive users" value={data.users.lifetime.inactive_users} />
                  <DetailRow label="New registrations" value={data.users.selected_period.new_registrations} />
                  <DetailRow label="Regular admins" value={data.users.lifetime.regular_admins} />
                  <DetailRow label="Super admins" value={data.users.lifetime.super_admins} />
                </div>
              </Card>

              <Card className="p-4">
                <h3 className="mb-4 font-semibold">Matches</h3>
                <div className="space-y-3 text-sm">
                  <DetailRow label="Total matches" value={data.matches.lifetime.total_matches} />
                  <DetailRow label="Upcoming" value={data.matches.current.upcoming} />
                  <DetailRow label="Live" value={data.matches.current.live} />
                  <DetailRow label="Bet closed" value={data.matches.current.bet_closed} />
                  <DetailRow label="Completed" value={data.matches.lifetime.completed} />
                  <DetailRow label="Cancelled" value={data.matches.lifetime.cancelled} />
                  <DetailRow label="Created in period" value={data.matches.selected_period.matches_created} />
                </div>
              </Card>

              <Card className="p-4">
                <h3 className="mb-4 font-semibold">Bets</h3>
                <div className="space-y-3 text-sm">
                  <DetailRow label="Total bets" value={data.bets.selected_period.total_bets} />
                  <DetailRow label="Pending" value={data.bets.selected_period.pending} />
                  <DetailRow label="Won" value={data.bets.selected_period.won} />
                  <DetailRow label="Lost" value={data.bets.selected_period.lost} />
                  <DetailRow label="Refunded" value={data.bets.selected_period.refunded} />
                  <DetailRow label="Total stake" value={money(data.bets.selected_period.total_stake)} />
                  <DetailRow label="Winning payouts" value={money(data.bets.selected_period.total_winning_payout)} />
                </div>
              </Card>

              <Card className="p-4">
                <h3 className="mb-4 font-semibold">Deposits</h3>
                <div className="space-y-3 text-sm">
                  <DetailRow label="Total requests" value={data.deposits.selected_period.total_requests} />
                  <DetailRow label="Pending" value={data.deposits.selected_period.pending} />
                  <DetailRow label="Approved" value={data.deposits.selected_period.approved} />
                  <DetailRow label="Rejected" value={data.deposits.selected_period.rejected} />
                  <DetailRow label="Approved amount" value={money(data.deposits.selected_period.total_approved_amount)} />
                </div>
              </Card>

              <Card className="p-4">
                <h3 className="mb-4 font-semibold">Withdrawals</h3>
                <div className="space-y-3 text-sm">
                  <DetailRow label="Total requests" value={data.withdrawals.selected_period.total_requests} />
                  <DetailRow label="Pending" value={data.withdrawals.selected_period.pending} />
                  <DetailRow label="Paid" value={data.withdrawals.selected_period.paid} />
                  <DetailRow label="Rejected" value={data.withdrawals.selected_period.rejected} />
                  <DetailRow label="Paid amount" value={money(data.withdrawals.selected_period.total_paid_amount)} />
                </div>
              </Card>

              <Card className="p-4">
                <h3 className="mb-4 font-semibold">Wallet transactions</h3>
                <div className="space-y-3 text-sm">
                  <DetailRow label="Total credits" value={money(data.wallet.selected_period.total_credits)} />
                  <DetailRow label="Total debits" value={money(data.wallet.selected_period.total_debits)} />
                  <DetailRow label="Deposit credits" value={money(data.wallet.selected_period.deposit_credits)} />
                  <DetailRow label="Winning credits" value={money(data.wallet.selected_period.winnings_credits)} />
                  <DetailRow label="Bet refunds" value={money(data.wallet.selected_period.bet_refund_credits)} />
                  <DetailRow label="Withdrawal refunds" value={money(data.wallet.selected_period.withdrawal_refund_credits)} />
                  <DetailRow label="Bet debits" value={money(data.wallet.selected_period.bet_debits)} />
                  <DetailRow label="Withdrawal debits" value={money(data.wallet.selected_period.withdrawal_debits)} />
                  <DetailRow label="Adjustment credits" value={money(data.wallet.selected_period.adjustment_credits)} />
                  <DetailRow label="Adjustment debits" value={money(data.wallet.selected_period.adjustment_debits)} />
                </div>
              </Card>
            </div>
          </section>

          {/* Recent activity */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <SectionTitle
                title="Recent activity"
                description="Latest registrations, deposits, withdrawals and bets."
              />
            </div>

            <Card className="overflow-hidden">
              {data.recent_activity.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted">
                  No recent activity found.
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {data.recent_activity.map((activity, index) => (
                    <div
                      key={`${activity.type}-${activity.user_id}-${activity.timestamp}-${index}`}
                      className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                          {activity.type === "deposit" ? (
                            <ArrowDownToLine className="h-4 w-4" />
                          ) : activity.type === "withdrawal" ? (
                            <ArrowUpFromLine className="h-4 w-4" />
                          ) : activity.type === "bet" ? (
                            <Target className="h-4 w-4" />
                          ) : (
                            <Users className="h-4 w-4" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {activity.user_name}
                          </p>
                          <p className="text-xs text-muted">
                            {activity.user_mobile} ·{" "}
                            {activityLabel[activity.type] || activity.type}
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            {formatDateTime(activity.timestamp)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 pl-12 sm:pl-0">
                        {activity.amount !== null && (
                          <span className="text-sm font-semibold tabular-nums">
                            {money(activity.amount)}
                          </span>
                        )}
                        <StatusBadge status={activity.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </section>
        </>
      )}
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted">{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  );
}
