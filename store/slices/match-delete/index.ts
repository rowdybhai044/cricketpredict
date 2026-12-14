"use client";
import { DeleteMatchResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { DELETE_MATCH } from "@/constants";
import { DeleteMatchPayload } from "@/types/matches/payloads";

const deleteMatchSlice = sliceCreator<DeleteMatchPayload, DeleteMatchResponse>(
  "deleteMatchAction",
  DELETE_MATCH,
  "delete"
);

const {
  reducer: deleteMatchReducer,
  asyncAction: deleteMatchAction,
  clearData: clearDeleteMatchAction,
} = deleteMatchSlice;
export { deleteMatchAction, clearDeleteMatchAction };
export default deleteMatchReducer;