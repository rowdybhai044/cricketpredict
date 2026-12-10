"use client";
import { ProfileResponse } from "../../../types/auth/responses";
import sliceCreator from "..";
import { PROFILE } from "@/constants";

const profileSlice = sliceCreator<undefined, ProfileResponse>(
  "profileAction",
  PROFILE,
  "get"
);

const {
  reducer: profileReducer,
  asyncAction: profileAction,
  clearData: clearProfileAction,
} = profileSlice;
export { profileAction, clearProfileAction };
export default profileReducer;