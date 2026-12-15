"use client";
import { WithdrawRejectResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { ADMIN_WITHDRAW_REJECT } from "@/constants";
import { WithdrawRejectPayload } from "@/types/matches/payloads";

const withdrawRejectSlice = sliceCreator<WithdrawRejectPayload, WithdrawRejectResponse>(
  "withdrawRejectAction",
  ADMIN_WITHDRAW_REJECT,
  "post"
);

const {
  reducer: withdrawRejectReducer,
  asyncAction: withdrawRejectAction,
  clearData: clearWithdrawRejectAction,
} = withdrawRejectSlice;
export { withdrawRejectAction, clearWithdrawRejectAction };
export default withdrawRejectReducer;