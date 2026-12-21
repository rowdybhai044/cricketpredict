"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  LayoutDashboard,
  LogOut,
  Menu,
  QrCode,
  Shield,
  Trophy,
  Users,
  X
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ThemeToggle } from "@/components/common/theme-toggle";
import { RoleGuard } from "@/components/guards/RoleGuard";
import { PageTransition } from "@/components/layout/page-transition";
import { Admin_Role } from "@/constants";
import { clearAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const ADMIN_ALLOWED_ROLES = [Admin_Role] as const;

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/teams", label: "Teams", icon: Shield },
  { href: "/admin/matches", label: "Matches", icon: Trophy },
  { href: "/admin/deposits", label: "Deposits", icon: ArrowDownToLine },
  { href: "/admin/withdrawals", label: "Withdrawals", icon: ArrowUpFromLine },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/qr", label: "QR code", icon: QrCode },
];

const isActive = (path: string, href: string) =>
  href === "/admin" ? path === href : path.startsWith(href);

function NavList({
  layoutId,
  onNavigate,
}: {
  /** Must differ between the desktop and mobile lists. */
  layoutId: string;
  onNavigate?: () => void;
}) {
  const path = usePathname();

  return (
    <nav className="space-y-1" aria-label="Admin">
      {nav.map(({ href, label, icon: Icon }, i) => {
        const on = isActive(path, href);

        return (
          <motion.div
            key={href}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.04 * i, duration: 0.25 }}
          >
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={on ? "page" : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                on ? "text-primary" : "text-muted hover:bg-elevated hover:text-foreground"
              )}
            >
              {on && (
                <motion.span
                  layoutId={layoutId}
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-primary/10 ring-1 ring-primary/20"
                >
                  <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
                </motion.span>
              )}
              <Icon className="relative h-5 w-5 transition-transform duration-200 group-hover:scale-110" />
              <span className="relative">{label}</span>
            </Link>
          </motion.div>
        );
      })}
    </nav>
  );
}

function Brand() {
  return (
    <div className="mb-6 px-3">
      <span className="text-xl font-bold tracking-tight">
        Toss<span className="text-primary">Win</span>
      </span>
      <span className="ml-2 rounded bg-elevated px-1.5 py-0.5 text-[11px] font-medium text-muted">
        Admin
      </span>
    </div>
  );
}

function SidebarFooter({
  onLogout,
  onNavigate,
}: {
  onLogout: () => void;
  onNavigate?: () => void;
}) {
  const [name, setName] = useState("");

  // read after mount to avoid a hydration mismatch
  useEffect(() => {
    setName(localStorage.getItem("name") || "");
  }, []);

  return (
    <div className="mt-auto space-y-1 border-t border-border pt-3">
      <div className="mb-2 flex items-center gap-3 rounded-xl bg-elevated p-2.5">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold uppercase text-primary-fg">
          {name.trim().charAt(0) || "A"}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{name || "Admin"}</p>
          <p className="text-xs text-muted">Administrator</p>
        </div>
      </div>

      <ThemeToggle variant="row" />

      <button
        type="button"
        onClick={onLogout}
        className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-all hover:bg-danger/10 hover:text-danger active:scale-[0.98]"
      >
        <LogOut className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
        Log out
      </button>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  const currentLabel = nav.find((n) => isActive(path, n.href))?.label ?? "Admin";

  const handleLogout = () => {
    setOpen(false);
    clearAuth();
    router.replace("/login");
  };

  // Esc closes the drawer, and the page behind it doesn't scroll
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <RoleGuard allowedRoles={ADMIN_ALLOWED_ROLES}>
      <div className="min-h-dvh bg-background">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-border bg-surface p-4 md:flex">
          <Brand />
          <div className="flex-1 overflow-y-auto">
            <NavList layoutId="nav-active-desktop" />
          </div>
          <SidebarFooter onLogout={handleLogout} />
        </aside>

        {/* Mobile header */}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-background/85 px-4 py-3 pt-safe backdrop-blur md:hidden">
          <button
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="-ml-1.5 rounded-full p-1.5 transition-colors hover:bg-elevated active:scale-95"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-bold tracking-tight">
            Toss<span className="text-primary">Win</span>
          </span>
          <span className="text-muted">/</span>
          <span className="truncate text-sm font-medium text-muted">{currentLabel}</span>
          <ThemeToggle variant="icon" className="ml-auto" />
        </header>

        {/* Mobile drawer */}
        <AnimatePresence>
          {open && (
            <div className="fixed inset-0 z-50 md:hidden">
              <motion.div
                className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
              />
              <motion.aside
                role="dialog"
                aria-modal="true"
                aria-label="Admin menu"
                className="absolute inset-y-0 left-0 flex w-72 flex-col bg-surface p-4 pt-safe pb-safe shadow-2xl"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 30, stiffness: 320 }}
              >
                <div className="flex items-start justify-between">
                  <Brand />
                  <button
                    aria-label="Close menu"
                    onClick={() => setOpen(false)}
                    className="rounded-full p-1.5 transition-colors hover:bg-elevated active:scale-95"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto">
                  <NavList layoutId="nav-active-mobile" onNavigate={() => setOpen(false)} />
                </div>

                <SidebarFooter onLogout={handleLogout} onNavigate={() => setOpen(false)} />
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        <main className="md:pl-60">
          <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
            <PageTransition>{children}</PageTransition>
          </div>
        </main>
      </div>
    </RoleGuard>
  );
}