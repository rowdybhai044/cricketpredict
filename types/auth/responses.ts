import { RoleType } from "@/constants";

export interface UserData {
  id: number;
  mobile: string;
  name: string;
  date_of_birth: string | null;
  role: RoleType;
  wallet_balance: string;
  is_superuser: boolean;
  date_joined: string;
}

export interface LoginData {
  success: boolean;
  message: string;
  tokens: {
    refresh: string;
    access: string;
  };
  user: UserData;
}

export type LoginPasswordResponse = LoginData;

export interface LoginSendOTPResponse {
  success: boolean;
  message: string;
  mobile: string;
}

export type VerifyOTPResponse = LoginData;

export interface SignUpSendOTPResponse {
  success: boolean;
  message: string;
  mobile: string;
}

export interface ResendOTPResponse {
  success: boolean;
  message: string;
  mobile: string;
  action: string;
}

export interface ForgotPasswordSendOTPResponse {
  success: boolean;
  message: string;
  mobile: string;
}

export interface ForgotPasswordResetResponse {
  success: boolean;
  message: string;
}

export interface ProfileResponse {
  success: boolean;
  user: UserData;
}


// User/Admin list item
export interface AdminUser extends UserData {
  is_active: boolean;
}

// User/Admin detail
export interface AdminUserDetail extends AdminUser {
  is_staff: boolean;
}

export interface GetAllUsersResponse {
  success: boolean;
  message: string;
  count: number
  next: string | null;
  previous: string | null;
  results: AdminUser[];
}

export interface GetUserByIDResponse {
  success: boolean;
  data: AdminUserDetail;
}

export interface AdminUserStatusResponse {
  success: boolean;
  message: string;
  data: AdminUserDetail;
}

export interface AdminCreateResponse {
  success: boolean;
  message: string;
  data: AdminUserDetail;
}

export interface AdminUpdateResponse {
  success: boolean;
  message: string;
  data: AdminUserDetail;
}

// Dashboard 
export interface AdminDashboardResponse {
  success: boolean;
  message: string;
  data: DashboardData;
}

export interface DashboardData {
  filters: DashboardFilters;
  overview: DashboardOverview;
  users: DashboardUsers;
  matches: DashboardMatches;
  bets: DashboardBets;
  deposits: DashboardDeposits;
  withdrawals: DashboardWithdrawals;
  wallet: DashboardWallet;
  charts: DashboardCharts;
  recent_activity: DashboardActivity[];
}

// ===================== FILTERS =====================

export interface DashboardFilters {
  period: "today" | "7days" | "30days" | "last_year" | "all" | "custom";
  start_date: string | null;
  end_date: string | null;
}

// ===================== OVERVIEW =====================

export interface DashboardOverview {
  lifetime: {
    total_users: number;
    total_admins: number;
    total_matches: number;
    total_bets: number;
    total_wallet_balance: string;
  };

  selected_period: {
    new_users: number;
    matches_created: number;
    bets_placed: number;
    deposits_approved_amount: string;
    withdrawals_paid_amount: string;
  };

  current: {
    active_users: number;
    live_matches: number;
    upcoming_matches: number;
    pending_deposits: number;
    pending_withdrawals: number;
  };
}

// ===================== USERS =====================

export interface DashboardUsers {
  lifetime: {
    total_users: number;
    active_users: number;
    inactive_users: number;
    total_admins: number;
    regular_admins: number;
    super_admins: number;
  };

  selected_period: {
    new_registrations: number;
  };

  current: {
    active_users: number;
    inactive_users: number;
  };
}

// ===================== MATCHES =====================

export interface DashboardMatches {
  lifetime: {
    total_matches: number;
    upcoming: number;
    live: number;
    bet_closed: number;
    completed: number;
    cancelled: number;
  };

  selected_period: {
    matches_created: number;
  };

  current: {
    upcoming: number;
    live: number;
    bet_closed: number;
  };
}

// ===================== BETS =====================

export interface BetStats {
  total_bets: number;
  pending: number;
  won: number;
  lost: number;
  refunded: number;
  cancelled: number;
  total_stake: string;
  total_winning_payout: string;
}

export interface DashboardBets {
  lifetime: BetStats;
  selected_period: BetStats;
}

// ===================== DEPOSITS =====================

export interface DepositStats {
  total_requests: number;
  pending: number;
  approved: number;
  rejected: number;
  total_approved_amount: string;
}

export interface DashboardDeposits {
  lifetime: DepositStats;
  selected_period: DepositStats;
}

// ===================== WITHDRAWALS =====================

export interface WithdrawalStats {
  total_requests: number;
  pending: number;
  paid: number;
  rejected: number;
  total_paid_amount: string;
}

export interface DashboardWithdrawals {
  lifetime: WithdrawalStats;
  selected_period: WithdrawalStats;
}

// ===================== WALLET =====================

export interface WalletStats {
  total_credits: string;
  total_debits: string;

  deposit_credits: string;
  winnings_credits: string;
  bet_refund_credits: string;
  withdrawal_refund_credits: string;
  adjustment_credits: string;

  bet_debits: string;
  withdrawal_debits: string;
  adjustment_debits: string;
}

export interface DashboardWallet {
  current: {
    total_wallet_balance: string;
  };

  lifetime: WalletStats;
  selected_period: WalletStats;
}

// ===================== CHARTS =====================

export interface DashboardAmountChartItem {
  date: string;
  amount: string;
}

export interface DashboardCountChartItem {
  date: string;
  count: number;
}

export interface DashboardCharts {
  deposits: DashboardAmountChartItem[];
  withdrawals: DashboardAmountChartItem[];
  bets: DashboardAmountChartItem[];
  registrations: DashboardCountChartItem[];
}

// ===================== RECENT ACTIVITY =====================

export type DashboardActivityType =
  | "user_registration"
  | "deposit"
  | "withdrawal"
  | "bet";

export interface DashboardActivity {
  type: DashboardActivityType;
  user_id: number;
  user_name: string;
  user_mobile: string;
  amount: string | null;
  status: string;
  timestamp: string;
}