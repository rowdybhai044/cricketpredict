"use client";
import { MyBetsResponse } from "../../../types/bets/responses";
import sliceCreator from "..";
import { MY_BETS } from "@/constants";

const myBetsSlice = sliceCreator<undefined, MyBetsResponse>(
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