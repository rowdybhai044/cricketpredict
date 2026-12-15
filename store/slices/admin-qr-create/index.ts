"use client";
import { CreateQRResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { CREATE_QR } from "@/constants";

const createQRSlice = sliceCreator<FormData, CreateQRResponse>(
  "createQRAction",
  CREATE_QR,
  "post"
);

const {
  reducer: createQRReducer,
  asyncAction: createQRAction,
  clearData: clearCreateQRAction,
} = createQRSlice;
export { createQRAction, clearCreateQRAction };
export default createQRReducer;