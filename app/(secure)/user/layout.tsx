"use client";

import { AnimatePresence, motion } from "framer-motion";
import { WifiOff } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { RoleGuard } from "@/components/guards/RoleGuard";
import { BottomNav } from "@/components/layout/bottom-nav";
import { PageTransition } from "@/components/layout/page-transition";
import { User_Role } from "@/constants";

const USER_ALLOWED_ROLES = [User_Role] as const;

function OfflineBanner() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  return (
    <AnimatePresence initial={false}>
      {offline && (
        <motion.div
          role="status"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden bg-danger text-white"
        >
          <div className="flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium">
            <WifiOff className="h-3.5 w-3.5" />
            You&apos;re offline. Some things may not load.
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();

  const hideNav =
    path.startsWith("/user/match/") ||
    path === "/user/wallet/deposit" ||
    path === "/user/wallet/withdraw";

  return (
    <RoleGuard allowedRoles={USER_ALLOWED_ROLES}>
      <div className="min-h-dvh bg-elevated/40">
        <div className="relative isolate mx-auto min-h-dvh max-w-md border-x border-border bg-background">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-gradient-to-b from-primary/[0.07] to-transparent"
          />

          <OfflineBanner />

          <div className={hideNav ? "pb-8" : "pb-24"}>
            <PageTransition>{children}</PageTransition>
          </div>

          {!hideNav && <BottomNav />}
        </div>
      </div>
    </RoleGuard>
  );
}