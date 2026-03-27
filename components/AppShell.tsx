"use client";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useConfig } from "./ConfigProvider";
import Nav from "./Nav";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { config, ready } = useConfig();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!ready) return;
    if (!config && pathname !== "/setup") {
      router.replace("/setup");
    }
  }, [ready, config, pathname, router]);

  if (!ready) return null;
  if (!config && pathname !== "/setup") return null;

  return (
    <>
      {pathname !== "/setup" && <Nav reports={config?.reports ?? []} />}
      <main className="max-w-4xl mx-auto px-6 py-10">{children}</main>
    </>
  );
}
