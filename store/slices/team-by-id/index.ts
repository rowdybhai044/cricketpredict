"use client";
import { GetTeamByIDResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { TEAM_BY_ID } from "@/constants";
import { GetTeamByIDPayload } from "@/types/matches/payloads";

const getTeamByIDSlice = sliceCreator<GetTeamByIDPayload, GetTeamByIDResponse>(
  "getTeamByIDAction",
  TEAM_BY_ID,
  "get"
);

const {
  reducer: getTeamByIDReducer,
  asyncAction: getTeamByIDAction,
  clearData: clearGetTeamByIDAction,
} = getTeamByIDSlice;
export { getTeamByIDAction, clearGetTeamByIDAction };
export default getTeamByIDReducer;