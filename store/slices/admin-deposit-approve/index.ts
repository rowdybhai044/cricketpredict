"use client";
import { DepositApproveResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { ADMIN_DEPOSIT_APPROVE } from "@/constants";
import { DepositApprovePayload } from "@/types/matches/payloads";

const depositApproveSlice = sliceCreator<DepositApprovePayload, DepositApproveResponse>(
  "depositApproveAction",
  ADMIN_DEPOSIT_APPROVE,
  "post"
);

const {
  reducer: depositApproveReducer,
  asyncAction: depositApproveAction,
  clearData: clearDepositApproveAction,
} = depositApproveSlice;
export { depositApproveAction, clearDepositApproveAction };
export default depositApproveReducer;