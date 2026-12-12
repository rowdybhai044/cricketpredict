"use client";
import { TransactionsPayload } from "../../../types/matches/payloads";
import { TransactionsResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { TRANSACTIONS } from "@/constants";

const transactionsSlice = sliceCreator<TransactionsPayload, TransactionsResponse>(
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