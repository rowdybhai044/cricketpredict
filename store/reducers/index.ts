import { combineReducers } from "redux";

// Auth
import loginPasswordReducer from "../slices/auth-login-password";
import loginSendOTPReducer from "../slices/auth-login-send-otp";
import signUpSendOTPReducer from "../slices/auth-signup-send-otp";
import verifyOTPReducer from "../slices/auth-verify-otp";
import resendOTPReducer from "../slices/auth-resend-otp";
import forgotPasswordSendOTPReducer from "../slices/auth-forgot-password-send-otp";
import forgotPasswordResetReducer from "../slices/auth-forgot-password-reset";
import profileReducer from "../slices/auth-profile";

// Matches
import getAllMatchesReducer from "../slices/matches-get";
import getMatchByIDReducer from "../slices/match-by-id";
import createMatchReducer from "../slices/match-create";
import editMatchReducer from "../slices/match-edit";
import deleteMatchReducer from "../slices/match-delete";

// Bets
import myBetsReducer from "../slices/user-my-bets";
import placeBetReducer from "../slices/user-place-bet";
import betsByMatchReducer from "../slices/match-bets";

// Wallet
import transactionsReducer from "../slices/user-transactions";
import makeDepositReducer from "../slices/user-make-deposit";
import makeWithdrawReducer from "../slices/user-make-withdrawals";
import walletAdjustmentReducer from "../slices/admin-wallet-adjustment";
import getQRReducer from "../slices/user-get-qr";
import cancelMatchReducer from "../slices/match-cancel";
import refundMatchBetsReducer from "../slices/match-refund-bets";
import depositApproveReducer from "../slices/admin-deposit-approve";
import depositRejectReducer from "../slices/admin-deposit-reject";
import getDepositRequestsReducer from "../slices/admin-deposit-requests";
import getWithdrawRequestsReducer from "../slices/admin-withdraw-requests";
import withdrawPaidReducer from "../slices/admin-withdraw-paid";
import withdrawRejectReducer from "../slices/admin-withdraw-reject";

// QR
import createQRReducer from "../slices/admin-qr-create";
import deleteQRReducer from "../slices/admin-qr-delete";
import activateQRReducer from "../slices/admin-qr-activate";
import adminGetQRReducer from "../slices/admin-get-qr";

// Users
import getAllUsersReducer from "../slices/admin-get-all-users";
import getUserByIDReducer from "../slices/admin-get-user-by-id";
import updateAdminReducer from "../slices/admin-update";
import createAdminReducer from "../slices/admin-create";
import userStatusReducer from "../slices/admin-user-status";
import adminDashboardReducer from "../slices/admin-dashboard";

// Teams
import getAllTeamsReducer from "../slices/teams-get";
import getTeamByIDReducer from "../slices/team-by-id";
import createTeamReducer from "../slices/team-create";
import editTeamReducer from "../slices/team-edit";

const rootReducer = combineReducers({
  loginPasswordReducer, loginSendOTPReducer, signUpSendOTPReducer,
  verifyOTPReducer, resendOTPReducer,
  forgotPasswordSendOTPReducer, forgotPasswordResetReducer,
  profileReducer,
  getAllMatchesReducer, getMatchByIDReducer, createMatchReducer, editMatchReducer, deleteMatchReducer,
  myBetsReducer, placeBetReducer, betsByMatchReducer,
  transactionsReducer, makeDepositReducer, makeWithdrawReducer, walletAdjustmentReducer,
  getQRReducer,
  cancelMatchReducer, refundMatchBetsReducer,
  getDepositRequestsReducer, depositApproveReducer, depositRejectReducer,
  getWithdrawRequestsReducer, withdrawPaidReducer, withdrawRejectReducer,
  createQRReducer, deleteQRReducer, activateQRReducer, adminGetQRReducer,
  getAllUsersReducer, getUserByIDReducer,
  createAdminReducer, updateAdminReducer, userStatusReducer,
  adminDashboardReducer,
  getAllTeamsReducer, getTeamByIDReducer, createTeamReducer, editTeamReducer,
});

export default rootReducer;

export type RootState = ReturnType<typeof rootReducer>;
