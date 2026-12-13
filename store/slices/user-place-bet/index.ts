"use client";
import { PLACE_BET } from "@/constants";
import sliceCreator from "..";
import { PlaceBetPayload } from "../../../types/matches/payloads";
import { PlaceBetResponse } from "../../../types/matches/responses";

const placeBetSlice = sliceCreator<PlaceBetPayload, PlaceBetResponse>(
  "placeBetAction",
  PLACE_BET,
  "post"
);

const {
  reducer: placeBetReducer,
  asyncAction: placeBetAction,
  clearData: clearPlaceBetAction,
} = placeBetSlice;
export { clearPlaceBetAction, placeBetAction };
export default placeBetReducer;