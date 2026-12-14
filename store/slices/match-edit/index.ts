"use client";
import { EditMatchResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { EDIT_MATCH } from "@/constants";
import { EditMatchPayload } from "@/types/matches/payloads";

const editMatchSlice = sliceCreator<EditMatchPayload, EditMatchResponse>(
  "editMatchAction",
  EDIT_MATCH,
  "patch"
);

const {
  reducer: editMatchReducer,
  asyncAction: editMatchAction,
  clearData: clearEditMatchAction,
} = editMatchSlice;
export { editMatchAction, clearEditMatchAction };
export default editMatchReducer;