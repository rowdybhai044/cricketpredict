"use client";
import { AdminUserStatusResponse } from "../../../types/auth/responses";
import sliceCreator from "..";
import { ADMIN_USER_STATUS } from "@/constants";
import { AdminUserStatusPayload } from "@/types/auth/payloads";

const userStatusSlice = sliceCreator<AdminUserStatusPayload, AdminUserStatusResponse>(
  "userStatusAction",
  ADMIN_USER_STATUS,
  "patch"
);

const {
  reducer: userStatusReducer,
  asyncAction: userStatusAction,
  clearData: clearUserStatusAction,
} = userStatusSlice;
export { userStatusAction, clearUserStatusAction };
export default userStatusReducer;