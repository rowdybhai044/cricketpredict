
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Admin_Role, User_Role } from "@/constants";
import { clearAuth } from "@/lib/auth";

export function HomeGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    // Guest can access homepage
    if (!token) {
      setIsChecking(false);
      return;
    }

    // Logged-in admin
    if (role === Admin_Role) {
      router.replace("/admin");
      return;
    }

    // Logged-in user
    if (role === User_Role) {
      router.replace("/user/matches");
      return;
    }

    // Invalid authentication data
    clearAuth();

    setIsChecking(false);
  }, [router]);

  if (isChecking) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="sr-only">Checking authentication...</span>
      </div>
    );
  }

  return <>{children}</>;
}
