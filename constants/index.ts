export const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export type RoleType =
    | typeof Admin_Role
    | typeof User_Role

export const Admin_Role = "admin"
export const User_Role = "user"

export const ROLE = [
    { value: Admin_Role, label: "Admin" },
    { value: User_Role, label: "User" },
];

export const LIMITS = {
    minDeposit: 200,
    minWithdraw: 500,
    minStake: 100,
    maxStake: 10000,
};

// Auth
export const LOGINPASSWORD = "/api/auth/login/password/"
export const LOGINSENDOTP = "/api/auth/login/send-otp/";
export const VERIFYOTP = "/api/auth/verify-otp/";
export const SIGNUPSENDOTP = "/api/auth/signup/";
export const RESENDOTP = "/api/auth/resend-otp/";
export const FORGOT_PASSWORD_SEND_OTP = "/api/auth/forgot-password/send-otp/";
export const FORGOT_PASSWORD_RESET = "/api/auth/forgot-password/reset/";
export const PROFILE = "/api/auth/profile/";

// Teams
export const TEAMS = "/api/matches/teams/";
export const TEAM_BY_ID = "/api/matches/teams/";
export const CREATE_TEAM = "/api/matches/teams/";
export const EDIT_TEAM = "/api/matches/teams/";

// Matches
export const MATCHES = "/api/matches/";
export const MATCH_BY_ID = "/api/matches/";
export const CREATE_MATCH = "/api/matches/";
export const EDIT_MATCH = "/api/matches/";
export const DELETE_MATCH = "/api/matches/";
export const CANCEL_MATCH = "/api/matches/";

// Bets
export const MY_BETS = "/api/matches/my-bets/";
export const PLACE_BET = "/api/matches/place-bet/";
export const BETS_BY_MATCH = "/api/matches/";
export const REFUND_MATCH_BETS = "/api/matches/";

// Wallet
export const PAYMENTS = "/api/payments/";
export const WALLET = "/api/wallet/";
export const TRANSACTIONS = "/api/wallet/transactions/";
export const DEPOSIT = "/api/payments/deposit/";
export const WITHDRAW = "/api/payments/withdraw/";
export const QR_IMAGE = "/api/payments/qr/";
export const WALLET_ADJUSTMENT = "/api/wallet/admin/adjust/";

// Admin Payments
export const ADMIN_DEPOSIT_REQUESTS = "/api/payments/deposits/";
export const ADMIN_DEPOSIT_APPROVE = "/api/payments/deposits/";
export const ADMIN_DEPOSIT_REJECT = "/api/payments/deposits/";
export const ADMIN_WITHDRAW_REQUESTS = "/api/payments/withdrawals/";
export const ADMIN_WITHDRAW_PAID = "/api/payments/withdrawals/";
export const ADMIN_WITHDRAW_REJECT = "/api/payments/withdrawals/";

// QR
export const ADMIN_GET_QR = "/api/payments/qr/admin/";
export const ACTIVATE_QR = "/api/payments/qr/admin/";
export const CREATE_QR = "/api/payments/qr/admin/create/";
export const DELETE_QR = "/api/payments/qr/admin/";

// Admin - User & Admin Management
export const ADMIN_ALL_USERS = "/api/auth/admin/";
export const ADMIN_USER_BY_ID = "/api/auth/admin/";
export const ADMIN_USER_STATUS = "/api/auth/admin/";

// Admin Management (Super Admin only)
export const ADMIN_CREATE = "/api/auth/admin/admins/";
export const ADMIN_UPDATE = "/api/auth/admin/admins/";

// Admin Dashboard
export const ADMIN_DASHBOARD = "/api/auth/admin/dashboard/";