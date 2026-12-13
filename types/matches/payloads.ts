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