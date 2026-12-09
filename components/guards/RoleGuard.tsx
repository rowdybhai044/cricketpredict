
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Admin_Role, User_Role } from "@/constants";
import { clearAuth } from "@/lib/auth";

type AllowedRole = typeof Admin_Role | typeof User_Role;

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: readonly AllowedRole[];
}

export function RoleGuard({
  children,
  allowedRoles,
}: Readonly<RoleGuardProps>) {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    // Not logged in: no access to protected routes
    if (!token) {
      router.replace("/login");
      return;
    }

    // Invalid role: clear authentication
    if (role !== Admin_Role && role !== User_Role) {
      clearAuth();
      router.replace("/login");
      return;
    }

    // Admin trying to access user routes
    if (role === Admin_Role && !allowedRoles.includes(Admin_Role)) {
      router.replace("/admin");
      return;
    }

    // User trying to access admin routes
    if (role === User_Role && !allowedRoles.includes(User_Role)) {
      router.replace("/user/matches");
      return;
    }

    // Authorized
    setIsChecking(false);
  }, [router, allowedRoles]);

  if (isChecking) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="sr-only">Verifying access...</span>
      </div>
    );
  }

  return <>{children}</>;
}
