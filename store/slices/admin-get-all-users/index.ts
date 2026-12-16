"use client";
import { GetAllUsersResponse } from "../../../types/auth/responses";
import sliceCreator from "..";
import { ADMIN_ALL_USERS } from "@/constants";
import { GetAllUsersPayload } from "@/types/auth/payloads";

const getAllUsersSlice = sliceCreator<GetAllUsersPayload, GetAllUsersResponse>(
  "getAllUsersAction",
  ADMIN_ALL_USERS,
  "get"
);

const {
  reducer: getAllUsersReducer,
  asyncAction: getAllUsersAction,
  clearData: clearGetAllUsersAction,
} = getAllUsersSlice;
export { getAllUsersAction, clearGetAllUsersAction };
export default getAllUsersReducer;