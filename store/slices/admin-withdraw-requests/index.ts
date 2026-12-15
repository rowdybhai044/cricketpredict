"use client";
import { GetWithdrawRequestsResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { ADMIN_WITHDRAW_REQUESTS } from "@/constants";
import { GetWithdrawRequestsPayload } from "@/types/matches/payloads";

const getWithdrawRequestsSlice = sliceCreator<GetWithdrawRequestsPayload, GetWithdrawRequestsResponse>(
  "getWithdrawRequestsAction",
  ADMIN_WITHDRAW_REQUESTS,
  "get"
);

const {
  reducer: getWithdrawRequestsReducer,
  asyncAction: getWithdrawRequestsAction,
  clearData: clearGetWithdrawRequestsAction,
} = getWithdrawRequestsSlice;
export { getWithdrawRequestsAction, clearGetWithdrawRequestsAction };
export default getWithdrawRequestsReducer;