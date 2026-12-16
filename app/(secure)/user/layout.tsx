
"use client";

import { usePathname } from "next/navigation";
import { BottomNav } from "@/components/layout/bottom-nav";
import { PageTransition } from "@/components/layout/page-transition";
import { RoleGuard } from "@/components/guards/RoleGuard";
import { User_Role } from "@/constants";

const USER_ALLOWED_ROLES = [User_Role] as const;

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const path = usePathname();

  const hideNav =
    path.startsWith("/user/match/") ||
    path === "/user/wallet/deposit" ||
    path === "/user/wallet/withdraw";

  return (
    <RoleGuard allowedRoles={USER_ALLOWED_ROLES}>
      <div className="min-h-dvh bg-elevated/40">
        <div className="relative mx-auto min-h-dvh max-w-md border-x border-border bg-background">
          <div className={hideNav ? "pb-8" : "pb-24"}>
            <PageTransition>{children}</PageTransition>
          </div>

          {!hideNav && <BottomNav />}
        </div>
      </div>
    </RoleGuard>
  );
}
