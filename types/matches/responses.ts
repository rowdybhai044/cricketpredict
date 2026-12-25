// Teams
export interface TeamData {
    id: number;
    name: string;
    short_name: string;
    category: string;
    image: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface GetAllTeamsResponse {
    success: boolean;
    message: string;
    count: number;
    next: string | null;
    previous: string | null;
    results: TeamData[];
}

export interface GetTeamByIDResponse {
    success: boolean;
    data: TeamData;
}

export interface CreateTeamResponse {
    success: boolean;
    message: string;
    team: TeamData;
}

export interface EditTeamResponse {
    success: boolean;
    message: string;
    team: TeamData;
}

// Matches
export interface MatchData {
    id: number;
    title: string;
    league_name: string;
    game_type: string;
    team_a: string;
    team_a_code: string;
    team_b: string;
    team_b_code: string;
    team_a_ref: number;
    team_a_details: TeamData;
    team_b_ref: number;
    team_b_details: TeamData;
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
    next: string | null;
    previous: string | null;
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
    message: string;
    count: number;
    next: string | null;
    previous: string | null;
    results: BetData[];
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
    success: boolean;
    message: string;
    count: number;
    next: string | null;
    previous: string | null;
    results: Transaction[];
}

export interface MakeDepositResponse {
    success: string;
    message: string;
    deposit: {
        id: number;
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
        id: number;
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

export interface WalletAdjustmentResponse {
    success: string;
    message: string;
    wallet_balance: string;
    transaction: {
        id: number;
        type: string;
        direction: string;
        amount: string;
        balance_after: string;
        reference: string;
        description: string;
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

export interface UserData {
    id: number;
    name: string;
    mobile: string;
}

export interface AdminDeposit {
    id: number;
    user: UserData;
    amount: string;
    utr: string;
    screenshot: string | null;
    status: string;
    admin_note: string;
    processed_by: string;
    processed_by_name: number;
    created_at: string;
    processed_at: string;
}

export interface AdminWithdraw {
    id: number;
    user: UserData;
    amount: string;
    method: string;
    upi_id: string;
    bank_name: string;
    account_number: string;
    ifsc_code: string;
    account_holder_name: string;
    status: string;
    admin_note: string;
    processed_by: string;
    processed_by_name: string;
    created_at: string;
    processed_at: string;
}

export interface GetDepositRequestsResponse {
    success: boolean;
    count: number;
    next: number | null;
    previous: number | null;
    results: AdminDeposit[]
}

export interface DepositApproveResponse {
    success: boolean;
    message: string;
    deposit: AdminDeposit;
    new_balance: string;
}

export interface DepositRejectResponse {
    success: boolean;
    message: string;
    deposit: AdminDeposit;
}

export interface GetWithdrawRequestsResponse {
    success: boolean;
    count: number;
    next: number | null;
    previous: number | null;
    results: AdminWithdraw[]
}

export interface WithdrawPaidResponse {
    success: boolean;
    message: string;
    withdrawal: AdminWithdraw;
}

export interface WithdrawRejectResponse {
    success: boolean;
    message: string;
    withdrawal: AdminWithdraw;
    new_balance: string;
}

export interface QRData {
    id: number;
    title: string;
    qr_image: string;
    upi_id: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface AdminGetQRResponse {
    success: boolean;
    count: number;
    results: QRData[];
}

export interface ActivateQRResponse {
    success: boolean;
    message: string;
    results: QRData;
}

export interface CreateQRResponse {
    success: boolean;
    message: string;
    results: QRData;
}

export interface DeleteQRResponse {
    success: boolean;
    message: string;
}
