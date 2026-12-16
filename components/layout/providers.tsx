"use client";
import store from "@/store";
import { ThemeProvider, useTheme } from "next-themes";
import { useEffect } from "react";
import { Provider } from "react-redux";
import { Toaster } from "sonner";

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return <Toaster position="top-center" richColors theme={resolvedTheme === "light" ? "light" : "dark"} />;
}

function RegisterSW() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => { });
    }
  }, []);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        {children}
        <ThemedToaster />
        <RegisterSW />
      </ThemeProvider>
    </Provider>
  );
}
