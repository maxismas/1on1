"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useConfig } from "@/components/ConfigProvider";
import { getCurrentValueFocus, getMonthName } from "@/lib/values";

function DashboardContent() {
  const searchParams = useSearchParams();
  const { config } = useConfig();
  const reportName = searchParams.get("report") ?? config?.reports[0]?.name ?? "";
  const reportCfg = config?.reports.find((r) => r.name === reportName);
  const valueFocus = getCurrentValueFocus();
  const month = getMonthName();
  const q = reportName ? `?report=${encodeURIComponent(reportName)}` : "";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-gray-400 mt-1">
          {config?.leaderName ? <span className="text-gray-200">{config.leaderName}</span> : "Welcome"} · 1:1s with{" "}
          <span className="text-gray-200">{reportName || "—"}</span> · {month}
        </p>
      </div>

      <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
        <div className="text-xs uppercase tracking-wider text-yellow-400 font-medium mb-1">Value Focus — {month}</div>
        <div className="text-lg font-semibold">{valueFocus}</div>
        <p className="text-gray-400 text-sm mt-1">Use this as the lens for coaching questions and feedback this month.</p>
      </div>

      {reportCfg && !reportCfg.boardDbId && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl px-5 py-4 text-sm text-gray-500">
          No task board configured for {reportName}. Prep briefs will focus on feedback history and values only.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href={`/prep${q}`} className="bg-yellow-400 text-gray-950 rounded-xl p-5 font-semibold hover:bg-yellow-300 transition-colors text-center">
          Generate Prep Brief →
        </Link>
        <Link href={`/feedback/new${q}`} className="bg-gray-800 rounded-xl p-5 font-medium hover:bg-gray-700 transition-colors text-center border border-gray-700">
          Log Feedback →
        </Link>
        <Link href={`/monthly${q}`} className="bg-gray-800 rounded-xl p-5 font-medium hover:bg-gray-700 transition-colors text-center border border-gray-700">
          Monthly Sync Prep →
        </Link>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return <Suspense fallback={null}><DashboardContent /></Suspense>;
}
