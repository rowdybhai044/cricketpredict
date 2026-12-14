"use client";
import { BetsByMatchResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { BETS_BY_MATCH } from "@/constants";
import { BetsByMatchPayload } from "@/types/matches/payloads";

const betsByMatchSlice = sliceCreator<BetsByMatchPayload, BetsByMatchResponse>(
  "betsByMatchAction",
  BETS_BY_MATCH,
  "get"
);

const {
  reducer: betsByMatchReducer,
  asyncAction: betsByMatchAction,
  clearData: clearBetsByMatchAction,
} = betsByMatchSlice;
export { betsByMatchAction, clearBetsByMatchAction };
export default betsByMatchReducer;