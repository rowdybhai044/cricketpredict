import { combineReducers } from "redux";

import loginPasswordReducer from "../slices/auth-login-password";
import loginSendOTPReducer from "../slices/auth-login-send-otp";
import signUpSendOTPReducer from "../slices/auth-signup-send-otp";
import verifyOTPReducer from "../slices/auth-verify-otp";
import resendOTPReducer from "../slices/auth-resend-otp";
import forgotPasswordSendOTPReducer from "../slices/auth-forgot-password-send-otp";
import forgotPasswordResetReducer from "../slices/auth-forgot-password-reset";
import profileReducer from "../slices/auth-profile";
import getAllMatchesReducer from "../slices/get-all-matches";
import myBetsReducer from "../slices/user-my-bets";
import placeBetReducer from "../slices/user-place-bet";
import getAllTransactionsReducer from "../slices/get-all-transactions";

const rootReducer = combineReducers({
  loginPasswordReducer, loginSendOTPReducer, signUpSendOTPReducer,
  verifyOTPReducer, resendOTPReducer,
  forgotPasswordSendOTPReducer, forgotPasswordResetReducer,
  profileReducer,
  getAllMatchesReducer,
  myBetsReducer, placeBetReducer,
  getAllTransactionsReducer,
});

export default rootReducer;

export type RootState = ReturnType<typeof rootReducer>;
