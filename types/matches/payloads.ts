// Teams
export interface GetAllTeamsPayload {
    endPoint?: string;
}

export interface GetTeamByIDPayload {
    endPoint?: string;
}

// Matches
export interface GetAllMatchesPayload {
    endPoint?: string;
}

export interface GetMatchByIDPayload {
    endPoint?: string;
}

export interface CreateMatchPayload {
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
    winner?: string;
    status?: string;
}

export interface EditMatchPayload {
    endPoint: string;
    title?: string;
    league_name?: string;
    game_type?: string;
    team_a?: string;
    team_a_code?: string;
    team_b?: string;
    team_b_code?: string;
    option_a?: string;
    option_b?: string;
    odds_a?: string;
    odds_b?: string;
    start_time?: string;
    bet_close_time?: string;
    winner?: string;
    status?: string;
}

export interface DeleteMatchPayload {
    endPoint: string;
}

export interface CancelMatchPayload {
    endPoint: string;
}

export interface RefundMatchBetsPayload {
    endPoint: string;
}

export interface MyBetsPayload {
    endPoint?: string;
}

export interface PlaceBetPayload {
    match_id: number;
    chosen_option: string;
    stake: string;
}

export interface BetsByMatchPayload {
    endPoint: string;
}

export interface TransactionsPayload {
    endPoint?: string;
}

export interface MakeDepositPayload {
    amount: string;
    utr: string;
    screenshot: string;
}

export interface MakeWithdrawPayload {
    amount: string;
    method: string;
    upi_id?: string;
    bank_name?: string;
    account_number?: string;
    confirm_account_number?: string;
    ifsc_code?: string;
    account_holder_name?: string;
}

export interface GetDepositRequestsPayload {
    endPoint: string
}

export interface DepositApprovePayload {
    endPoint: string;
}

export interface DepositRejectPayload {
    endPoint: string;
    admin_note?: string;
}

export interface GetWithdrawRequestsPayload {
    endPoint: string
}

export interface WithdrawPaidPayload {
    endPoint: string;
    admin_note?: string;
}

export interface WithdrawRejectPayload {
    endPoint: string;
    admin_note?: string;
}

export interface ActivateQRPayload {
    endPoint: string;
}

export interface DeleteQRPayload {
    endPoint: string;
}