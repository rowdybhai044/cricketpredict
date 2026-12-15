"use client";
import { WithdrawPaidResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { ADMIN_WITHDRAW_PAID } from "@/constants";
import { WithdrawPaidPayload } from "@/types/matches/payloads";

const withdrawPaidSlice = sliceCreator<WithdrawPaidPayload, WithdrawPaidResponse>(
  "withdrawPaidAction",
  ADMIN_WITHDRAW_PAID,
  "post"
);

const {
  reducer: withdrawPaidReducer,
  asyncAction: withdrawPaidAction,
  clearData: clearWithdrawPaidAction,
} = withdrawPaidSlice;
export { withdrawPaidAction, clearWithdrawPaidAction };
export default withdrawPaidReducer;