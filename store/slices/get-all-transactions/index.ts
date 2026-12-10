"use client";
import { GetAllTransactionsResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { TRANSACTIONS } from "@/constants";
// import { GetAllTransactionsPayload } from "@/types/matches/payloads";

const getAllTransactionsSlice = sliceCreator<undefined, GetAllTransactionsResponse>(
  "getAllTransactionsAction",
  TRANSACTIONS,
  "get"
);

const {
  reducer: getAllTransactionsReducer,
  asyncAction: getAllTransactionsAction,
  clearData: clearGetAllTransactionsAction,
} = getAllTransactionsSlice;
export { getAllTransactionsAction, clearGetAllTransactionsAction };
export default getAllTransactionsReducer;