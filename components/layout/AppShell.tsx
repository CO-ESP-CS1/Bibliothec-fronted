import type { ReactNode } from "react";
import { OfflineBanner } from "../ui/OfflineBanner";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <OfflineBanner variant="compact" />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
