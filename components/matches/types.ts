
import type { GetAllMatchesResponse } from "@/types/matches/responses";

export type Match = GetAllMatchesResponse["results"][number];

export type MatchForm = {
    id?: number;
    title: string;
    aName: string;
    aCode: string;
    bName: string;
    bCode: string;
    oddsA: string;
    oddsB: string;
    startTime: string;
    betCloseTime: string;
    tournament: string;
    format: string;
};

export const emptyForm: MatchForm = {
    title: "",
    aName: "",
    aCode: "",
    bName: "",
    bCode: "",
    oddsA: "1.95",
    oddsB: "1.95",
    startTime: "",
    betCloseTime: "",
    tournament: "",
    format: "T20",
};

export type Winner = "option_a" | "option_b";
