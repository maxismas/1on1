"use client";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useConfig } from "@/components/ConfigProvider";
import type { MonthlySummary } from "@/lib/claude";

function MonthlyContent() {
  const searchParams = useSearchParams();
  const { config } = useConfig();
  const reportName = searchParams.get("report") ?? config?.reports[0]?.name ?? "";
  const reportCfg = config?.reports.find((r) => r.name === reportName);

  const [summary, setSummary] = useState<MonthlySummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    if (!config) return;
    setLoading(true); setError(""); setSummary(null);
    try {
      const res = await fetch("/api/ai/monthly", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          report: reportName,
          boardDbId: reportCfg?.boardDbId,
          isTeamBoard: reportCfg?.isTeamBoard,
          feedbackDbId: config.feedbackDbId,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      setSummary(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Monthly Sync Prep</h1>
          <p className="text-gray-400 mt-1 text-sm">For <span className="text-gray-200">{reportName || "—"}</span> — this month</p>
        </div>
        <button onClick={generate} disabled={loading}
          className="bg-yellow-400 text-gray-950 px-5 py-2.5 rounded-lg font-semibold hover:bg-yellow-300 transition-colors disabled:opacity-50">
          {loading ? "Generating…" : "Generate Summary"}
        </button>
      </div>

      {error && <div className="bg-red-950 border border-red-800 text-red-300 rounded-lg px-4 py-3 text-sm">{error}</div>}
      {loading && <div className="text-gray-400 text-sm animate-pulse">Pulling board data and feedback…</div>}

      {summary && (
        <div className="space-y-5">
          <Card title="Delivery This Month"><p className="text-gray-300 leading-relaxed text-sm">{summary.deliverySummary}</p></Card>
          <Card title="Values & Behaviours" accent="yellow"><p className="text-gray-300 leading-relaxed text-sm">{summary.valuesFeedbackSummary}</p></Card>
          <Card title="OKR Contribution"><p className="text-gray-300 leading-relaxed text-sm">{summary.oqrContribution}</p></Card>
          <Card title="Growth Edge" accent="blue"><p className="text-gray-300 leading-relaxed text-sm">{summary.growthEdge}</p></Card>
          <Card title="Suggested Objectives for Next Month">
            <ol className="space-y-2 list-decimal list-inside">
              {summary.nextMonthObjectives.map((o, i) => <li key={i} className="text-gray-300 text-sm">{o}</li>)}
            </ol>
          </Card>
        </div>
      )}
    </div>
  );
}

function Card({ title, children, accent }: { title: string; children: React.ReactNode; accent?: "yellow" | "blue" }) {
  const s = { yellow: "border-yellow-800 bg-yellow-950/30", blue: "border-blue-900 bg-blue-950/20", default: "border-gray-800 bg-gray-900" };
  const l = { yellow: "text-yellow-400", blue: "text-blue-400", default: "text-gray-500" };
  return (
    <div className={`rounded-xl p-5 border ${s[accent ?? "default"]}`}>
      <div className={`text-xs uppercase tracking-wider font-medium mb-3 ${l[accent ?? "default"]}`}>{title}</div>
      {children}
    </div>
  );
}

export default function MonthlyPage() {
  return <Suspense fallback={<div className="text-gray-400">Loading…</div>}><MonthlyContent /></Suspense>;
}
