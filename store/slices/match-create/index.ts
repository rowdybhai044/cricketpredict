"use client";
import { CreateMatchResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { CREATE_MATCH } from "@/constants";
import { CreateMatchPayload } from "@/types/matches/payloads";

const createMatchSlice = sliceCreator<CreateMatchPayload, CreateMatchResponse>(
  "createMatchAction",
  CREATE_MATCH,
  "post"
);

const {
  reducer: createMatchReducer,
  asyncAction: createMatchAction,
  clearData: clearCreateMatchAction,
} = createMatchSlice;
export { createMatchAction, clearCreateMatchAction };
export default createMatchReducer;