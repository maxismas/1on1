"use client";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useConfig } from "@/components/ConfigProvider";
import type { PrepBrief } from "@/lib/claude";

function PrepContent() {
  const searchParams = useSearchParams();
  const { config } = useConfig();
  const reportName = searchParams.get("report") ?? config?.reports[0]?.name ?? "";
  const reportCfg = config?.reports.find((r) => r.name === reportName);

  const [brief, setBrief] = useState<PrepBrief | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    if (!config) return;
    setLoading(true); setError(""); setBrief(null);
    try {
      const res = await fetch("/api/ai/brief", {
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
      setBrief(await res.json());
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
          <h1 className="text-2xl font-bold">1:1 Prep Brief</h1>
          <p className="text-gray-400 mt-1 text-sm">
            For <span className="text-gray-200">{reportName || "—"}</span>
            {!reportCfg?.boardDbId && <span className="text-gray-600 ml-2">(no board configured)</span>}
          </p>
        </div>
        <button onClick={generate} disabled={loading}
          className="bg-yellow-400 text-gray-950 px-5 py-2.5 rounded-lg font-semibold hover:bg-yellow-300 transition-colors disabled:opacity-50">
          {loading ? "Generating…" : "Generate Brief"}
        </button>
      </div>

      {error && <div className="bg-red-950 border border-red-800 text-red-300 rounded-lg px-4 py-3 text-sm">{error}</div>}
      {loading && <div className="text-gray-400 text-sm animate-pulse">Reading board and generating brief…</div>}

      {brief && (
        <div className="space-y-6">
          <Section title="Board Summary"><p className="text-gray-300 leading-relaxed">{brief.boardSummary}</p></Section>
          {brief.blockersToAddress.length > 0 && (
            <Section title="Blockers to Address" accent="red">
              <ul className="space-y-2">
                {brief.blockersToAddress.map((b, i) => (
                  <li key={i} className="flex gap-2 text-sm"><span className="text-red-400">⚠</span><span className="text-gray-300">{b}</span></li>
                ))}
              </ul>
            </Section>
          )}
          <Section title="Coaching Questions">
            <ol className="space-y-3 list-decimal list-inside">
              {brief.coachingQuestions.map((q, i) => <li key={i} className="text-gray-300 text-sm leading-relaxed">{q}</li>)}
            </ol>
          </Section>
          <Section title={`Value Focus — ${brief.valueFocus.value}`} accent="yellow">
            <p className="text-gray-300 text-sm leading-relaxed">{brief.valueFocus.prompt}</p>
          </Section>
          <Section title="OKR Alignment">
            {brief.oqrAlignment.aligned.length > 0 && (
              <div className="mb-3">
                <div className="text-xs text-green-400 uppercase tracking-wider mb-2">Connected</div>
                <ul className="space-y-1">{brief.oqrAlignment.aligned.map((a, i) => <li key={i} className="text-sm text-gray-300 flex gap-2"><span className="text-green-400">✓</span>{a}</li>)}</ul>
              </div>
            )}
            {brief.oqrAlignment.unaligned.length > 0 && (
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">No OKR link</div>
                <ul className="space-y-1">{brief.oqrAlignment.unaligned.map((u, i) => <li key={i} className="text-sm text-gray-500 flex gap-2"><span>–</span>{u}</li>)}</ul>
              </div>
            )}
          </Section>
        </div>
      )}
    </div>
  );
}

function Section({ title, children, accent }: { title: string; children: React.ReactNode; accent?: "yellow" | "red" }) {
  const border = accent === "yellow" ? "border-yellow-800 bg-yellow-950/30" : accent === "red" ? "border-red-900 bg-red-950/30" : "border-gray-800 bg-gray-900";
  const label = accent === "yellow" ? "text-yellow-400" : accent === "red" ? "text-red-400" : "text-gray-500";
  return (
    <div className={`rounded-xl p-5 border ${border}`}>
      <div className={`text-xs uppercase tracking-wider font-medium mb-3 ${label}`}>{title}</div>
      {children}
    </div>
  );
}

export default function PrepPage() {
  return <Suspense fallback={<div className="text-gray-400">Loading…</div>}><PrepContent /></Suspense>;
}
