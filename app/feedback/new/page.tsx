"use client";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useConfig } from "@/components/ConfigProvider";
import { getCurrentValueFocus, ALL_VALUES } from "@/lib/values";

function NewFeedbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { config } = useConfig();
  const reportName = searchParams.get("report") ?? config?.reports[0]?.name ?? "";

  const [form, setForm] = useState({
    person: reportName,
    value: getCurrentValueFocus(),
    assessment: "Skilled",
    behaviour: "",
    notes: "",
    date: new Date().toISOString().split("T")[0],
    meetingType: "Weekly",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function save() {
    if (!form.behaviour.trim()) { setError("Behaviour description is required."); return; }
    if (!config?.feedbackDbId) { setError("No feedback database configured. Go to Settings."); return; }
    setSaving(true); setError("");
    try {
      const res = await fetch("/api/notion/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feedbackDbId: config.feedbackDbId, entry: form }),
      });
      if (!res.ok) throw new Error(await res.text());
      router.push("/feedback");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save.");
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold">Log Feedback</h1>
        <p className="text-gray-400 mt-1 text-sm">Record a values observation using skilled / overused / underskilled</p>
      </div>

      {error && <div className="bg-red-950 border border-red-800 text-red-300 rounded-lg px-4 py-3 text-sm">{error}</div>}

      <div className="space-y-5">
        <Field label="Value">
          <select value={form.value} onChange={(e) => update("value", e.target.value)} className={inputCls}>
            {ALL_VALUES.map((v) => <option key={v}>{v}</option>)}
          </select>
        </Field>

        <Field label="Assessment">
          <div className="flex gap-3">
            {["Skilled", "Overused", "Underskilled"].map((a) => (
              <button key={a} onClick={() => update("assessment", a)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                  form.assessment === a
                    ? a === "Skilled" ? "bg-green-900 border-green-700 text-green-300"
                      : a === "Overused" ? "bg-yellow-900 border-yellow-700 text-yellow-300"
                      : "bg-red-900 border-red-700 text-red-300"
                    : "bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-500"
                }`}>
                {a}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Behaviour observed">
          <textarea value={form.behaviour} onChange={(e) => update("behaviour", e.target.value)}
            placeholder="Describe the specific behaviour you observed…" rows={3} className={`${inputCls} resize-none`} />
        </Field>

        <Field label="Notes (optional)">
          <textarea value={form.notes} onChange={(e) => update("notes", e.target.value)}
            placeholder="Any context or examples…" rows={2} className={`${inputCls} resize-none`} />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Date">
            <input type="date" value={form.date} onChange={(e) => update("date", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Meeting type">
            <select value={form.meetingType} onChange={(e) => update("meetingType", e.target.value)} className={inputCls}>
              <option>Weekly</option>
              <option>Monthly</option>
            </select>
          </Field>
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={save} disabled={saving}
          className="bg-yellow-400 text-gray-950 px-6 py-2.5 rounded-lg font-semibold hover:bg-yellow-300 transition-colors disabled:opacity-50">
          {saving ? "Saving…" : "Save Feedback"}
        </button>
        <button onClick={() => router.back()} className="px-6 py-2.5 rounded-lg text-gray-400 hover:text-gray-200 transition-colors">
          Cancel
        </button>
      </div>
    </div>
  );
}

const inputCls = "w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:border-yellow-500";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs uppercase tracking-wider text-gray-500 font-medium">{label}</label>
      {children}
    </div>
  );
}

export default function NewFeedbackPage() {
  return <Suspense fallback={null}><NewFeedbackContent /></Suspense>;
}
