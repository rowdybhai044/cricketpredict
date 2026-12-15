"use client";
import { GetDepositRequestsResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { ADMIN_DEPOSIT_REQUESTS } from "@/constants";
import { GetDepositRequestsPayload } from "@/types/matches/payloads";

const getDepositRequestsSlice = sliceCreator<GetDepositRequestsPayload, GetDepositRequestsResponse>(
  "getDepositRequestsAction",
  ADMIN_DEPOSIT_REQUESTS,
  "get"
);

const {
  reducer: getDepositRequestsReducer,
  asyncAction: getDepositRequestsAction,
  clearData: clearGetDepositRequestsAction,
} = getDepositRequestsSlice;
export { getDepositRequestsAction, clearGetDepositRequestsAction };
export default getDepositRequestsReducer;