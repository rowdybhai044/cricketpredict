"use client";
import { PlaceBetPayload } from "../../../types/matches/payloads";
import { PlaceBetResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { PLACE_BET } from "@/constants";

const placeBetSlice = sliceCreator<PlaceBetPayload, PlaceBetResponse>(
  "placeBetAction",
  PLACE_BET,
  "get"
);

const {
  reducer: placeBetReducer,
  asyncAction: placeBetAction,
  clearData: clearPlaceBetAction,
} = placeBetSlice;
export { placeBetAction, clearPlaceBetAction };
export default placeBetReducer;