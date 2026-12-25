import { loginPasswordAction, clearLoginPasswordAction } from "../slices/auth-login-password";
import { loginSendOTPAction, clearLoginSendOTPAction } from "../slices/auth-login-send-otp";
import { signUpSendOTPAction, clearSignUpSendOTPAction } from "../slices/auth-signup-send-otp";
import { verifyOTPAction, clearVerifyOTPAction } from "../slices/auth-verify-otp"
import { resendOTPAction, clearResendOTPAction } from "../slices/auth-resend-otp";
import { forgotPasswordSendOTPAction, clearForgotPasswordSendOTPAction } from "../slices/auth-forgot-password-send-otp";
import { forgotPasswordResetAction, clearForgotPasswordResetAction } from "../slices/auth-forgot-password-reset";
import { profileAction, clearProfileAction } from "../slices/auth-profile";

import { getAllMatchesAction, clearGetAllMatchesAction } from "../slices/matches-get"
import { getMatchByIDAction, clearGetMatchByIDAction } from "../slices/match-by-id";
import { createMatchAction, clearCreateMatchAction } from "../slices/match-create";
import { editMatchAction, clearEditMatchAction } from "../slices/match-edit";
import { deleteMatchAction, clearDeleteMatchAction } from "../slices/match-delete";

import { myBetsAction, clearMyBetsAction } from "../slices/user-my-bets";
import { placeBetAction, clearPlaceBetAction } from "../slices/user-place-bet";
import { betsByMatchAction, clearBetsByMatchAction } from "../slices/match-bets";

import { transactionsAction, clearTransactionsAction } from "../slices/user-transactions";
import { makeDepositAction, clearMakeDepositAction } from "../slices/user-make-deposit";
import { makeWithdrawAction, clearMakeWithdrawAction } from "../slices/user-make-withdrawals";
import { walletAdjustmentAction, clearWalletAdjustmentAction } from "../slices/admin-wallet-adjustment";

import { getQRAction, clearGetQRAction } from "../slices/user-get-qr";

import { cancelMatchAction, clearCancelMatchAction } from "../slices/match-cancel";
import { refundMatchBetsAction, clearRefundMatchBetsAction } from "../slices/match-refund-bets";

import { depositApproveAction, clearDepositApproveAction } from "../slices/admin-deposit-approve";
import { depositRejectAction, clearDepositRejectAction } from "../slices/admin-deposit-reject";
import { getDepositRequestsAction, clearGetDepositRequestsAction } from "../slices/admin-deposit-requests";
import { getWithdrawRequestsAction, clearGetWithdrawRequestsAction } from "../slices/admin-withdraw-requests";
import { withdrawPaidAction, clearWithdrawPaidAction } from "../slices/admin-withdraw-paid";
import { withdrawRejectAction, clearWithdrawRejectAction } from "../slices/admin-withdraw-reject";

import { createQRAction, clearCreateQRAction } from "../slices/admin-qr-create";
import { deleteQRAction, clearDeleteQRAction } from "../slices/admin-qr-delete";
import { activateQRAction, clearActivateQRAction } from "../slices/admin-qr-activate";
import { adminGetQRAction, clearAdminGetQRAction } from "../slices/admin-get-qr";

// Users
import { getAllUsersAction, clearGetAllUsersAction } from "../slices/admin-get-all-users";
import { getUserByIDAction, clearGetUserByIDAction } from "../slices/admin-get-user-by-id";
import { updateAdminAction, clearUpdateAdminAction } from "../slices/admin-update";
import { createAdminAction, clearCreateAdminAction } from "../slices/admin-create";
import { userStatusAction, clearUserStatusAction } from "../slices/admin-user-status";

import { adminDashboardAction, clearAdminDashboardAction } from "../slices/admin-dashboard";

// Teams
import { getAllTeamsAction, clearGetAllTeamsAction } from "../slices/teams-get";
import { getTeamByIDAction, clearGetTeamByIDAction } from "../slices/team-by-id";
import { createTeamAction, clearCreateTeamAction } from "../slices/team-create";
import { editTeamAction, clearEditTeamAction } from "../slices/team-edit";

export {
  loginPasswordAction, clearLoginPasswordAction,
  loginSendOTPAction, clearLoginSendOTPAction,
  signUpSendOTPAction, clearSignUpSendOTPAction,
  verifyOTPAction, clearVerifyOTPAction,
  resendOTPAction, clearResendOTPAction,
  forgotPasswordSendOTPAction, clearForgotPasswordSendOTPAction,
  forgotPasswordResetAction, clearForgotPasswordResetAction,
  profileAction, clearProfileAction,
  getAllMatchesAction, clearGetAllMatchesAction,
  getMatchByIDAction, clearGetMatchByIDAction,
  createMatchAction, clearCreateMatchAction,
  editMatchAction, clearEditMatchAction,
  deleteMatchAction, clearDeleteMatchAction,
  myBetsAction, clearMyBetsAction,
  placeBetAction, clearPlaceBetAction,
  betsByMatchAction, clearBetsByMatchAction,
  transactionsAction, clearTransactionsAction,
  makeDepositAction, clearMakeDepositAction,
  makeWithdrawAction, clearMakeWithdrawAction,
  walletAdjustmentAction, clearWalletAdjustmentAction,
  getQRAction, clearGetQRAction,
  cancelMatchAction, clearCancelMatchAction,
  refundMatchBetsAction, clearRefundMatchBetsAction,
  depositApproveAction, clearDepositApproveAction,
  depositRejectAction, clearDepositRejectAction,
  getDepositRequestsAction, clearGetDepositRequestsAction,
  withdrawPaidAction, clearWithdrawPaidAction,
  withdrawRejectAction, clearWithdrawRejectAction,
  getWithdrawRequestsAction, clearGetWithdrawRequestsAction,
  createQRAction, clearCreateQRAction,
  deleteQRAction, clearDeleteQRAction,
  activateQRAction, clearActivateQRAction,
  adminGetQRAction, clearAdminGetQRAction,

  getAllUsersAction, clearGetAllUsersAction,
  getUserByIDAction, clearGetUserByIDAction,
  updateAdminAction, clearUpdateAdminAction,
  createAdminAction, clearCreateAdminAction,
  userStatusAction, clearUserStatusAction,

  adminDashboardAction, clearAdminDashboardAction,

  getAllTeamsAction, clearGetAllTeamsAction,
  getTeamByIDAction, clearGetTeamByIDAction,
  createTeamAction, clearCreateTeamAction,
  editTeamAction, clearEditTeamAction,
}