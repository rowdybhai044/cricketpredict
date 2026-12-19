"use client";
import { CreateTeamResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { CREATE_TEAM } from "@/constants";

const createTeamSlice = sliceCreator<FormData, CreateTeamResponse>(
  "createTeamAction",
  CREATE_TEAM,
  "post"
);

const {
  reducer: createTeamReducer,
  asyncAction: createTeamAction,
  clearData: clearCreateTeamAction,
} = createTeamSlice;
export { createTeamAction, clearCreateTeamAction };
export default createTeamReducer;