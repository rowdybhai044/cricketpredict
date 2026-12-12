"use client";
import { MakeWithdrawPayload } from "../../../types/matches/payloads"
import { MakeWithdrawResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { WITHDRAW } from "@/constants";

const makeWithdrawSlice = sliceCreator<MakeWithdrawPayload, MakeWithdrawResponse>(
  "makeWithdrawAction",
  WITHDRAW,
  "post"
);

const {
  reducer: makeWithdrawReducer,
  asyncAction: makeWithdrawAction,
  clearData: clearMakeWithdrawAction,
} = makeWithdrawSlice;
export { makeWithdrawAction, clearMakeWithdrawAction };
export default makeWithdrawReducer;