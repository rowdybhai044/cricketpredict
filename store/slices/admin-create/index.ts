"use client";
import { AdminCreateResponse } from "../../../types/auth/responses";
import sliceCreator from "..";
import { ADMIN_CREATE } from "@/constants";
import { AdminCreatePayload } from "@/types/auth/payloads";

const createAdminSlice = sliceCreator<AdminCreatePayload, AdminCreateResponse>(
  "createAdminAction",
  ADMIN_CREATE,
  "post"
);

const {
  reducer: createAdminReducer,
  asyncAction: createAdminAction,
  clearData: clearCreateAdminAction,
} = createAdminSlice;
export { createAdminAction, clearCreateAdminAction };
export default createAdminReducer;