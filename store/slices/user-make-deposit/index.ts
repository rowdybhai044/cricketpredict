"use client";
import { MakeDepositPayload } from "../../../types/matches/payloads";
import { MakeDepositResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { DEPOSIT } from "@/constants";

const makeDepositSlice = sliceCreator<MakeDepositPayload, MakeDepositResponse>(
  "makeDepositAction",
  DEPOSIT,
  "post"
);

const {
  reducer: makeDepositReducer,
  asyncAction: makeDepositAction,
  clearData: clearMakeDepositAction,
} = makeDepositSlice;
export { makeDepositAction, clearMakeDepositAction };
export default makeDepositReducer;