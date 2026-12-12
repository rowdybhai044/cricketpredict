"use client";
import { TransactionsResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { TRANSACTIONS } from "@/constants";
// import { TransactionsPayload } from "@/types/matches/payloads";

const transactionsSlice = sliceCreator<undefined, TransactionsResponse>(
  "transactionsAction",
  TRANSACTIONS,
  "get"
);

const {
  reducer: transactionsReducer,
  asyncAction: transactionsAction,
  clearData: clearTransactionsAction,
} = transactionsSlice;
export { transactionsAction, clearTransactionsAction };
export default transactionsReducer;