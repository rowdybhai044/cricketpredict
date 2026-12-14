"use client";
import { RefundMatchBetsResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { REFUND_MATCH_BETS } from "@/constants";
import { RefundMatchBetsPayload } from "@/types/matches/payloads";

const refundMatchBetsSlice = sliceCreator<RefundMatchBetsPayload, RefundMatchBetsResponse>(
  "refundMatchBetsAction",
  REFUND_MATCH_BETS,
  "post"
);

const {
  reducer: refundMatchBetsReducer,
  asyncAction: refundMatchBetsAction,
  clearData: clearRefundMatchBetsAction,
} = refundMatchBetsSlice;
export { refundMatchBetsAction, clearRefundMatchBetsAction };
export default refundMatchBetsReducer;