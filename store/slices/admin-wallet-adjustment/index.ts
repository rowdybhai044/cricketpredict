"use client";
import { WalletAdjustmentResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { WALLET_ADJUSTMENT } from "@/constants";
import { WalletAdjustmentPayload } from "@/types/matches/payloads";

const walletAdjustmentSlice = sliceCreator<WalletAdjustmentPayload, WalletAdjustmentResponse>(
  "walletAdjustmentAction",
  WALLET_ADJUSTMENT,
  "post"
);

const {
  reducer: walletAdjustmentReducer,
  asyncAction: walletAdjustmentAction,
  clearData: clearWalletAdjustmentAction,
} = walletAdjustmentSlice;
export { walletAdjustmentAction, clearWalletAdjustmentAction };
export default walletAdjustmentReducer;