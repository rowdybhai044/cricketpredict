"use client";
import { DepositRejectResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { ADMIN_DEPOSIT_REJECT } from "@/constants";
import { DepositRejectPayload } from "@/types/matches/payloads";

const depositRejectSlice = sliceCreator<DepositRejectPayload, DepositRejectResponse>(
  "depositRejectAction",
  ADMIN_DEPOSIT_REJECT,
  "post"
);

const {
  reducer: depositRejectReducer,
  asyncAction: depositRejectAction,
  clearData: clearDepositRejectAction,
} = depositRejectSlice;
export { depositRejectAction, clearDepositRejectAction };
export default depositRejectReducer;