"use client";
import { PlaceBetPayload } from "../../../types/bets/payloads";
import { PlaceBetResponse } from "../../../types/bets/responses";
import sliceCreator from "..";
import { PLACE_BET } from "@/constants";

const placeBetSlice = sliceCreator<undefined, PlaceBetResponse>(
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