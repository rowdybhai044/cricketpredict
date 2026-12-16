"use client";
import { AdminDashboardResponse } from "../../../types/auth/responses";
import sliceCreator from "..";
import { ADMIN_DASHBOARD } from "@/constants";
import { AdminDashboardPayload } from "@/types/auth/payloads";

const adminDashboardSlice = sliceCreator<AdminDashboardPayload, AdminDashboardResponse>(
  "adminDashboardAction",
  ADMIN_DASHBOARD,
  "get"
);

const {
  reducer: adminDashboardReducer,
  asyncAction: adminDashboardAction,
  clearData: clearAdminDashboardAction,
} = adminDashboardSlice;
export { adminDashboardAction, clearAdminDashboardAction };
export default adminDashboardReducer;