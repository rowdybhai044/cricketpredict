"use client";
import { ActivateQRResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { ACTIVATE_QR } from "@/constants";
import { ActivateQRPayload } from "@/types/matches/payloads";

const activateQRSlice = sliceCreator<ActivateQRPayload, ActivateQRResponse>(
  "activateQRAction",
  ACTIVATE_QR,
  "post"
);

const {
  reducer: activateQRReducer,
  asyncAction: activateQRAction,
  clearData: clearActivateQRAction,
} = activateQRSlice;
export { activateQRAction, clearActivateQRAction };
export default activateQRReducer;