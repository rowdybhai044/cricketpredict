"use client";
import { GetUserByIDResponse } from "../../../types/auth/responses";
import sliceCreator from "..";
import { ADMIN_USER_BY_ID } from "@/constants";
import { GetUserByIDPayload } from "@/types/auth/payloads";

const getUserByIDSlice = sliceCreator<GetUserByIDPayload, GetUserByIDResponse>(
  "getUserByIDAction",
  ADMIN_USER_BY_ID,
  "get"
);

const {
  reducer: getUserByIDReducer,
  asyncAction: getUserByIDAction,
  clearData: clearGetUserByIDAction,
} = getUserByIDSlice;
export { getUserByIDAction, clearGetUserByIDAction };
export default getUserByIDReducer;