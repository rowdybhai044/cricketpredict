export interface GetAllMatchesPayload {
    endPoint?: string;
}

export interface MyBetsPayload {
    endPoint?: string;
}

export interface PlaceBetPayload {
    match_id: number;
    chosen_option: string;
    stake: string;
}