"use client";
import { GetMatchByIDResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { MATCHES } from "@/constants";
import { GetMatchByIDPayload } from "@/types/matches/payloads";

const getMatchByIDSlice = sliceCreator<GetMatchByIDPayload, GetMatchByIDResponse>(
  "getMatchByIDAction",
  MATCHES,
  "get"
);

const {
  reducer: getMatchByIDReducer,
  asyncAction: getMatchByIDAction,
  clearData: clearGetMatchByIDAction,
} = getMatchByIDSlice;
export { getMatchByIDAction, clearGetMatchByIDAction };
export default getMatchByIDReducer;