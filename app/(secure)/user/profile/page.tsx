"use client";

import { AnimatePresence, motion, type Variants } from "framer-motion";
import {
  Bell,
  CalendarDays,
  ChevronRight,
  Download,
  HelpCircle,
  History,
  LogOut,
  Moon,
  ShieldCheck,
  Sun,
  Wallet,
} from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Skeleton } from "@/components/skeletons/skeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/user/page-header";
import { clearAuth } from "@/lib/auth";
import { cn, maskMobile } from "@/lib/utils";

type BIPEvent = Event & { prompt: () => Promise<void> };

const EASE = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE } },
};

function Row({
  icon: Icon,
  label,
  right,
  onClick,
  danger,
}: {
  icon: React.ElementType;
  label: string;
  right?: React.ReactNode;
  onClick?: () => void;
  danger?: boolean;
}) {
  const Comp = onClick ? "button" : "div";

  return (
    <Comp
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 py-3.5 text-left transition-colors",
        onClick && "active:bg-elevated/60",
        danger && "text-danger"
      )}
    >
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-xl",
          danger ? "bg-danger/10 text-danger" : "bg-elevated text-muted"
        )}
      >
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <span className="flex-1 text-sm font-medium">{label}</span>
      {right ?? (onClick && !danger && <ChevronRight className="h-4 w-4 text-muted" />)}
    </Comp>
  );
}

function QuickTile({
  href,
  icon: Icon,
  title,
  hint,
}: {
  href: string;
  icon: React.ElementType;
  title: string;
  hint: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] motion-reduce:hover:translate-y-0"
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-110">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-muted">{hint}</p>
      </div>
    </Link>
  );
}

export default function Profile() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [notif, setNotif] = useState(true);
  const [logout, setLogout] = useState(false);
  const [install, setInstall] = useState<BIPEvent | null>(null);

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [joined, setJoined] = useState("");

  useEffect(() => {
    setName(localStorage.getItem("name") || "");
    setMobile(localStorage.getItem("mobile") || "");

    const date = localStorage.getItem("date_joined");
    const parsed = date ? new Date(date) : null;
    setJoined(
      parsed && !Number.isNaN(parsed.getTime())
        ? parsed.toLocaleDateString("en-IN", { month: "short", year: "numeric" })
        : ""
    );

    setNotif(localStorage.getItem("notifications") !== "off");
    setReady(true);
  }, []);

  useEffect(() => {
    setMounted(true);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstall(e as BIPEvent);
    };
    const onInstalled = () => {
      setInstall(null);
      toast.success("TossWin installed");
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleLogout = () => {
    clearAuth();
    router.replace("/login");
  };

  const toggleNotif = (v: boolean) => {
    setNotif(v);
    localStorage.setItem("notifications", v ? "on" : "off");
  };

  const dark = resolvedTheme !== "light";
  const ThemeIcon = dark ? Moon : Sun;
  const initial = (name.trim().charAt(0) || "P").toUpperCase();

  return (
    <>
      <PageHeader title="Profile" back={false} />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-5 px-4 pt-5"
      >
        {/* Identity */}
        <motion.div variants={item}>
          {!ready ? (
            <Card className="flex items-center gap-4 p-4" role="status" aria-busy="true">
              <span className="sr-only">Loading profile</span>
              <Skeleton className="size-16 shrink-0 rounded-2xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-24" />
              </div>
            </Card>
          ) : (
            <Card className="overflow-hidden p-0">
              <div className="flex items-center gap-4 bg-gradient-to-br from-primary/20 via-primary/5 to-transparent p-4">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-primary-fg shadow-md">
                  {initial}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-lg font-bold">{name || "Player"}</p>
                  {mobile && (
                    <p className="text-sm tabular-nums text-muted">+91 {maskMobile(mobile)}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-border px-4 py-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Mobile verified
                </span>
                {joined && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-elevated px-2.5 py-1 text-xs font-medium text-muted">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Member since {joined}
                  </span>
                )}
              </div>
            </Card>
          )}
        </motion.div>

        {/* Install */}
        <AnimatePresence>
          {install && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <Card className="flex items-center gap-3 border-primary/40 bg-primary/5 p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Download className="h-5 w-5" />
                </span>
                <p className="flex-1 text-sm">Install TossWin for faster access.</p>
                <Button
                  size="sm"
                  onClick={async () => {
                    await install.prompt();
                    setInstall(null);
                  }}
                >
                  Install
                </Button>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick actions */}
        <motion.div variants={item} className="grid grid-cols-2 gap-3">
          <QuickTile href="/user/wallet/" icon={Wallet} title="Wallet" hint="Balance & payments" />
          <QuickTile
            href="/user/wallet/transactions/"
            icon={History}
            title="Transactions"
            hint="All your activity"
          />
        </motion.div>

        {/* Preferences */}
        <motion.div variants={item}>
          <Card className="divide-y divide-border px-4">
            <Row
              icon={ThemeIcon}
              label="Dark theme"
              right={
                mounted ? (
                  <Switch
                    label="Dark theme"
                    checked={dark}
                    onChange={(v) => setTheme(v ? "dark" : "light")}
                  />
                ) : (
                  <span className="block h-6 w-11" />
                )
              }
            />
            <Row
              icon={Bell}
              label="Notifications"
              right={<Switch label="Notifications" checked={notif} onChange={toggleNotif} />}
            />
          </Card>
        </motion.div>

        {/* Support & account */}
        <motion.div variants={item}>
          <Card className="divide-y divide-border px-4">
            <Row
              icon={HelpCircle}
              label="Help and support"
              onClick={() => toast.info("Support opens here")}
            />
            <Row icon={LogOut} label="Log out" danger onClick={() => setLogout(true)} />
          </Card>
        </motion.div>

        <motion.p variants={item} className="pb-2 text-center text-xs text-muted">
          TossWin v1.0 · 18+ · Play responsibly
        </motion.p>
      </motion.div>

      <Modal
        open={logout}
        onClose={() => setLogout(false)}
        title="Log out?"
        description="You can log back in with your mobile number anytime."
        footer={
          <>
            <Button variant="outline" className="flex-1" onClick={() => setLogout(false)}>
              Stay
            </Button>
            <Button variant="dangerSolid" className="flex-1" onClick={handleLogout}>
              Log out
            </Button>
          </>
        }
      >
        <span />
      </Modal>
    </>
  );
}