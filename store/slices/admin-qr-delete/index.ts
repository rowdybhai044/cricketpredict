"use client";
import { DeleteQRResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { DELETE_QR } from "@/constants";
import { DeleteQRPayload } from "@/types/matches/payloads";

const deleteQRSlice = sliceCreator<DeleteQRPayload, DeleteQRResponse>(
  "deleteQRAction",
  DELETE_QR,
  "delete"
);

const {
  reducer: deleteQRReducer,
  asyncAction: deleteQRAction,
  clearData: clearDeleteQRAction,
} = deleteQRSlice;
export { deleteQRAction, clearDeleteQRAction };
export default deleteQRReducer;