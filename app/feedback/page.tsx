"use client";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useConfig } from "@/components/ConfigProvider";
import type { FeedbackEntry } from "@/lib/notion";

const VALUE_COLORS: Record<string, string> = {
  "Truth over comfort": "text-purple-400",
  "Act with agency": "text-yellow-400",
  "Focus on the future": "text-blue-400",
  "Ship great things": "text-green-400",
  "One team, one system": "text-orange-400",
};

const ASSESSMENT_COLORS: Record<string, string> = {
  Skilled: "bg-green-900 text-green-300",
  Overused: "bg-yellow-900 text-yellow-300",
  Underskilled: "bg-red-900 text-red-300",
};

function FeedbackContent() {
  const searchParams = useSearchParams();
  const { config } = useConfig();
  const reportName = searchParams.get("report") ?? config?.reports[0]?.name ?? "";

  const [entries, setEntries] = useState<FeedbackEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!config?.feedbackDbId) { setLoading(false); return; }
    fetch("/api/notion/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ _action: "list", feedbackDbId: config.feedbackDbId, person: reportName }),
    })
      .then((r) => r.json())
      .then(setEntries)
      .catch(() => setError("Could not load feedback."))
      .finally(() => setLoading(false));
  }, [config, reportName]);

  const q = reportName ? `?report=${encodeURIComponent(reportName)}` : "";

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Feedback Log</h1>
          <p className="text-gray-400 mt-1 text-sm">{reportName} · {entries.length} entries</p>
        </div>
        <Link href={`/feedback/new${q}`}
          className="bg-yellow-400 text-gray-950 px-5 py-2.5 rounded-lg font-semibold hover:bg-yellow-300 transition-colors">
          + Log Feedback
        </Link>
      </div>

      {error && <div className="bg-red-950 border border-red-800 text-red-300 rounded-lg px-4 py-3 text-sm">{error}</div>}
      {loading && <div className="text-gray-400 text-sm animate-pulse">Loading…</div>}

      {!loading && entries.length === 0 && !error && (
        <div className="bg-gray-900 rounded-xl p-8 border border-gray-800 text-center text-gray-500">
          No feedback logged yet.{" "}
          <Link href={`/feedback/new${q}`} className="text-yellow-400 hover:underline">Log your first entry →</Link>
        </div>
      )}

      <div className="space-y-3">
        {entries.map((e) => (
          <div key={e.id} className="bg-gray-900 rounded-xl p-5 border border-gray-800">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-sm font-medium ${VALUE_COLORS[e.value] ?? "text-gray-300"}`}>{e.value}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ASSESSMENT_COLORS[e.assessment] ?? "bg-gray-800 text-gray-400"}`}>{e.assessment}</span>
                  <span className="text-xs text-gray-500">{e.meetingType}</span>
                </div>
                <p className="text-gray-300 text-sm">{e.behaviour}</p>
                {e.notes && <p className="text-gray-500 text-xs">{e.notes}</p>}
              </div>
              <div className="text-xs text-gray-600 shrink-0">{e.date}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FeedbackPage() {
  return <Suspense fallback={null}><FeedbackContent /></Suspense>;
}
