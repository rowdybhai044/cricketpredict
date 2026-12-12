"use client";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { TxnRow } from "@/components/txn-row";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { inr } from "@/lib/utils";
import {
  clearProfileAction,
  clearTransactionsAction,
  profileAction,
  transactionsAction
} from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { ProfileResponse } from "@/types/auth/responses";
import { TransactionsResponse } from "@/types/matches/responses";
import { ArrowDownToLine, ArrowUpFromLine, Receipt } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Wallet() {
  const dispatch = useAppDispatch()
  const [error, setError] = useState('');
  const [user, setUser] = useState<ProfileResponse['user']>()

  const {
    loading: profileLoading,
    successData: profileSuccessData,
    error: profileError,
    errorInfo: profileErrorInfo,
  } = useAppSelector((state) => state.profileReducer);

  // handle success data
  useEffect(() => {
    if (profileSuccessData) {
      const user = profileSuccessData?.user || [];
      setUser(user)
      dispatch(clearProfileAction())
    }
  }, [profileSuccessData, dispatch])

  // handle errors
  useEffect(() => {
    if (profileError) {
      if (profileErrorInfo) {
        setError(profileErrorInfo)
      } else {
        setError("Unable to fetch matches. Please try again.")
      }
    }
  }, [profileError, profileErrorInfo])

  useEffect(() => {
    dispatch(profileAction())
  }, [dispatch])


  const [transactions, setTransactions] = useState<TransactionsResponse['results']['transactions']>()

  const {
    loading: transactionsLoading,
    successData: transactionsSuccessData,
    error: transactionsError,
    errorInfo: transactionsErrorInfo,
  } = useAppSelector((state) => state.transactionsReducer);

  // handle success data
  useEffect(() => {
    if (transactionsSuccessData) {
      const betData = transactionsSuccessData?.results?.transactions || [];
      setTransactions(betData)
      dispatch(clearTransactionsAction())
    }
  }, [transactionsSuccessData, dispatch])

  // handle errors
  useEffect(() => {
    if (transactionsError) {
      if (transactionsErrorInfo) {
        setError(transactionsErrorInfo)
      } else {
        setError("Unable to fetch matches. Please try again.")
      }
    }
  }, [transactionsError, transactionsErrorInfo])

  useEffect(() => {
    dispatch(transactionsAction({}))
  }, [dispatch])

  return (
    <>
      <PageHeader title="Wallet" back={false} showWallet={false} />
      <div className="space-y-6 px-4 pt-6">
        <Card className="px-4 py-8 text-center">
          <p className="text-sm text-muted">Available balance</p>
          <p className="mt-2 text-[40px] font-bold leading-[48px] tabular-nums text-accent">{inr(Number(user?.wallet_balance))}</p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link href="/user/wallet/deposit"><Button className="w-full"><ArrowDownToLine className="h-5 w-5" />Deposit</Button></Link>
            <Link href="/user/wallet/withdraw"><Button variant="outline" className="w-full"><ArrowUpFromLine className="h-5 w-5" />Withdraw</Button></Link>
          </div>
        </Card>

        <section>
          <div className="mb-1 flex items-center justify-between">
            <h2 className="text-[17px] font-semibold">Recent transactions</h2>
            {(transactions?.length ?? 0) > 5 && (
              <Link
                href="/user/wallet/transactions"
                className="text-sm font-medium text-primary"
              >
                View all
              </Link>
            )}
          </div>

          {transactionsLoading ? (
            <Card className="px-4 py-6 text-center">
              <p className="text-sm text-muted">Loading transactions...</p>
            </Card>
          ) : transactions?.length === 0 ? (
            <EmptyState
              icon={<Receipt className="h-7 w-7" />}
              title="No transactions yet"
              hint="Deposits, withdrawals and bet results will appear here."
            />
          ) : (
            <Card className="divide-y divide-border px-4">
              {transactions?.slice(0, 5).map((t) => (
                <TxnRow key={t.id} t={t} />
              ))}
            </Card>
          )}

        </section>
      </div>
    </>
  );
}
