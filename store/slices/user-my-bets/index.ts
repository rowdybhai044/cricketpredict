"use client";
import { MyBetsPayload } from "../../../types/matches/payloads"
import { MyBetsResponse } from "../../../types/matches/responses";
import sliceCreator from "..";
import { MY_BETS } from "@/constants";

const myBetsSlice = sliceCreator<MyBetsPayload, MyBetsResponse>(
  "myBetsAction",
  MY_BETS,
  "get"
);

const {
  reducer: myBetsReducer,
  asyncAction: myBetsAction,
  clearData: clearMyBetsAction,
} = myBetsSlice;
export { myBetsAction, clearMyBetsAction };
export default myBetsReducer;