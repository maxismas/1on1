import type { Metadata } from "next";
import "./globals.css";
import { ConfigProvider } from "@/components/ConfigProvider";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "1:1 Copilot — Lunar Rails",
  description: "AI-powered 1:1 meeting tool",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-950 text-gray-100 min-h-screen antialiased">
        <ConfigProvider>
          <AppShell>{children}</AppShell>
        </ConfigProvider>
      </body>
    </html>
  );
}
