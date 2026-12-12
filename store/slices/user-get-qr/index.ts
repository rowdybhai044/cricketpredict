"use client";
import { GetQRResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { QR_IMAGE } from "@/constants";

const getQRSlice = sliceCreator<undefined, GetQRResponse>(
  "getQRAction",
  QR_IMAGE,
  "get"
);

const {
  reducer: getQRReducer,
  asyncAction: getQRAction,
  clearData: clearGetQRAction,
} = getQRSlice;
export { getQRAction, clearGetQRAction };
export default getQRReducer;