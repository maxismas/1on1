"use client";
import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import type { ReportConfig } from "@/lib/config";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/prep", label: "Prep Brief" },
  { href: "/feedback", label: "Feedback" },
  { href: "/monthly", label: "Monthly Sync" },
];

function NavInner({ reports }: { reports: ReportConfig[] }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const current = searchParams.get("report") ?? reports[0]?.name ?? "";

  function hrefWithReport(base: string) {
    if (!current) return base;
    return `${base}?report=${encodeURIComponent(current)}`;
  }

  function onReportChange(name: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("report", name);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <nav className="border-b border-gray-800 bg-gray-950">
      <div className="max-w-4xl mx-auto px-6 flex items-center justify-between h-14">
        <span className="font-semibold text-yellow-400 tracking-tight">1:1 Copilot</span>
        <div className="flex items-center gap-6">
          {links.map((l) => (
            <Link
              key={l.href}
              href={hrefWithReport(l.href)}
              className={`text-sm transition-colors ${
                pathname === l.href ? "text-yellow-400 font-medium" : "text-gray-400 hover:text-gray-100"
              }`}
            >
              {l.label}
            </Link>
          ))}
          {reports.length > 1 && (
            <select
              value={current}
              onChange={(e) => onReportChange(e.target.value)}
              className="bg-gray-800 border border-gray-700 text-gray-100 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-yellow-500"
            >
              {reports.map((r) => (
                <option key={r.name} value={r.name}>{r.name}</option>
              ))}
            </select>
          )}
          <Link href="/setup" className="text-xs text-gray-600 hover:text-gray-400 transition-colors">Settings</Link>
        </div>
      </div>
    </nav>
  );
}

export default function Nav({ reports }: { reports: ReportConfig[] }) {
  return (
    <Suspense fallback={<div className="h-14 border-b border-gray-800 bg-gray-950" />}>
      <NavInner reports={reports} />
    </Suspense>
  );
}
