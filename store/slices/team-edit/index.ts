"use client";
import { EditTeamResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { EDIT_TEAM } from "@/constants";
import { EditTeamPayload } from "@/types/matches/payloads";

const editTeamSlice = sliceCreator<FormData, EditTeamResponse>(
  "editTeamAction",
  EDIT_TEAM,
  "patch"
);

const {
  reducer: editTeamReducer,
  asyncAction: editTeamAction,
  clearData: clearEditTeamAction,
} = editTeamSlice;
export { editTeamAction, clearEditTeamAction };
export default editTeamReducer;