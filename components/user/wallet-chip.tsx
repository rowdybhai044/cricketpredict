"use client";
import { inr } from "@/lib/utils";
import { clearProfileAction, profileAction } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { ProfileResponse } from "@/types/auth/responses";
import { Wallet } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export function WalletChip() {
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
      const user = profileSuccessData.user;

      localStorage.setItem("wallet", String(user.wallet_balance));
      setUser(user);

      window.dispatchEvent(new Event("walletUpdated"));

      dispatch(clearProfileAction());
    }
  }, [profileSuccessData, dispatch]);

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

  // Listen for wallet balance updates
  useEffect(() => {
    const updateWallet = () => {
      const wallet = Number(localStorage.getItem("wallet") || 0);

      setUser((previousUser) =>
        previousUser
          ? { ...previousUser, wallet_balance: String(wallet) }
          : previousUser
      );
    };

    window.addEventListener("walletUpdated", updateWallet);

    return () => {
      window.removeEventListener("walletUpdated", updateWallet);
    };
  }, []);

  useEffect(() => {
    dispatch(profileAction())
  }, [dispatch])

  return (
    <Link href="/user/wallet" className="flex items-center gap-2 rounded-full border border-border bg-surface py-1.5 pl-2.5 pr-3.5 transition-colors hover:bg-elevated" aria-label="Open wallet">
      <Wallet className="h-4 w-4 text-accent" />
      <span className="text-sm font-semibold tabular-nums text-accent">{inr(Number(user?.wallet_balance))}</span>
    </Link>
  );
}
