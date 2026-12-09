export interface Bet {
    id: number;
    match: string;
    match_title: string;
    chosen_option: string;
    stake: string;
    odds: string;
    potential_payout: string;
    status: string;
    created_at: string;
}

export interface MyBetsResponse {
    success: boolean;
    bets: Bet[];
}

export interface PlaceBetResponse {
    success: boolean;
    message: string;
    bet: Bet;
    new_balance: string;
}