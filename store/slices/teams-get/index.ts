"use client";
import { GetAllTeamsResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { TEAMS } from "@/constants";
import { GetAllTeamsPayload } from "@/types/matches/payloads";

const getAllTeamsSlice = sliceCreator<GetAllTeamsPayload, GetAllTeamsResponse>(
  "getAllTeamsAction",
  TEAMS,
  "get"
);

const {
  reducer: getAllTeamsReducer,
  asyncAction: getAllTeamsAction,
  clearData: clearGetAllTeamsAction,
} = getAllTeamsSlice;
export { getAllTeamsAction, clearGetAllTeamsAction };
export default getAllTeamsReducer;