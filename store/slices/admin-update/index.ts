"use client";
import { AdminUpdateResponse } from "../../../types/auth/responses";
import sliceCreator from "..";
import { ADMIN_UPDATE } from "@/constants";
import { AdminUpdatePayload } from "@/types/auth/payloads";

const updateAdminSlice = sliceCreator<AdminUpdatePayload, AdminUpdateResponse>(
  "updateAdminAction",
  ADMIN_UPDATE,
  "patch"
);

const {
  reducer: updateAdminReducer,
  asyncAction: updateAdminAction,
  clearData: clearUpdateAdminAction,
} = updateAdminSlice;
export { updateAdminAction, clearUpdateAdminAction };
export default updateAdminReducer;