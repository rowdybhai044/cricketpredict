"use client";
import { AdminGetQRResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { ADMIN_GET_QR } from "@/constants";

const adminGetQRSlice = sliceCreator<undefined, AdminGetQRResponse>(
  "adminGetQRAction",
  ADMIN_GET_QR,
  "get"
);

const {
  reducer: adminGetQRReducer,
  asyncAction: adminGetQRAction,
  clearData: clearAdminGetQRAction,
} = adminGetQRSlice;
export { adminGetQRAction, clearAdminGetQRAction };
export default adminGetQRReducer;