export interface MatchData {
    id: number;
    title: string;
    league_name: string;
    game_type: string;
    team_a: string;
    team_a_code: string;
    team_b: string;
    team_b_code: string;
    option_a: string;
    option_b: string;
    odds_a: string;
    odds_b: string;
    start_time: string;
    bet_close_time: string;
    status: string;
    winner: string | null;
    bet_statistics: {
        total_bets: number;
        total_stake: string;
        pending: number;
        won: number;
        lost: number;
        cancelled: number;
        refunded: number;
    }
}

export interface GetAllMatchesResponse {
    success: boolean;
    message: string;
    count: number;
    next: string;
    previous: string;
    results: MatchData[];
}

export interface GetMatchByIDResponse {
    success: boolean;
    data: MatchData;
}

export interface CreateMatchResponse {
    success: boolean;
    message: string;
    match: MatchData;
}

export interface EditMatchResponse {
    success: boolean;
    message: string;
    match: MatchData;
}

export interface DeleteMatchResponse {
    success: boolean;
    message: string;
}

export interface CancelMatchResponse {
    success: boolean;
    message: string;
    match: MatchData;
}

export interface RefundMatchBetsResponse {
    success: boolean;
    message: string;
    refunded_count: number;
}

export interface BetData {
    id: number;
    match: MatchData;
    chosen_option: string;
    stake: string;
    odds: string;
    potential_payout: string;
    status: string;
    created_at: string;
    settled_at: string;
}

export interface MyBetsResponse {
    success: boolean;
    bets: BetData[];
}

export interface PlaceBetResponse {
    success: boolean;
    message: string;
    bet: BetData;
    new_balance: string;
}

export interface BetsByMatchResponse {
    success: string;
    data: {
        count: number;
        next: string | null;
        previous: string | null;
        results: {
            id: number;
            user: {
                id: number;
                name: string;
                mobile: string;
            };
            chosen_option: string;
            stake: string;
            odds: string;
            potential_payout: string;
            status: string;
            created_at: string;
        }[]
    };
}

export interface Transaction {
    id: string;
    type:
    | "deposit"
    | "withdrawal"
    | "withdrawal_refund"
    | "bet_placed"
    | "bet_won"
    | "bet_lost"
    | "bet_refund"
    | "adjustment";
    amount: string;
    status: string;
    balance_after: string;
    reference: string;
    description: string;
    created_at: string;

    method?: string;
    upi_id?: string;
    bank_name?: string;
    account_number?: string;
    ifsc_code?: string;
    account_holder_name?: string;
    admin_note?: string;
    processed_at?: string;
    direction?: string;

    bet: BetData;
    match: MatchData;
}

export interface TransactionsResponse {
    count: number;
    next: number | null;
    previous: number | null;
    results: {
        success: boolean;
        transactions: Transaction[];
    };
}

export interface MakeDepositResponse {
    success: string;
    message: string;
    deposit: {
        id: string;
        amount: string;
        utr: string;
        screenshot: string | null;
        status: string;
        created_at: string;
    }
}

export interface MakeWithdrawResponse {
    success: string;
    message: string;
    new_balance: string;
    withdrawal: {
        id: string;
        amount: string;
        method: string;
        upi_id: string;
        bank_name: string;
        account_number: string;
        ifsc_code: string;
        account_holder_name: string;
        status: string;
        created_at: string;
    }
}

export interface GetQRResponse {
    success: boolean;
    qr: {
        id: number;
        title: string;
        qr_image: string;
        upi_id: string;
    }
}