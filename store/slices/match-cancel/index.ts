"use client";
import { CancelMatchResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { CANCEL_MATCH } from "@/constants";
import { CancelMatchPayload } from "@/types/matches/payloads";

const cancelMatchSlice = sliceCreator<CancelMatchPayload, CancelMatchResponse>(
  "cancelMatchAction",
  CANCEL_MATCH,
  "post"
);

const {
  reducer: cancelMatchReducer,
  asyncAction: cancelMatchAction,
  clearData: clearCancelMatchAction,
} = cancelMatchSlice;
export { cancelMatchAction, clearCancelMatchAction };
export default cancelMatchReducer;