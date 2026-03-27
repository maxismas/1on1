"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useConfig } from "@/components/ConfigProvider";
import type { ReportConfig, AppConfig } from "@/lib/config";

const EMPTY_REPORT: ReportConfig = { name: "", boardDbId: "", isTeamBoard: false };

function notionDbId(url: string): string {
  // Accept raw ID or full Notion URL and extract the 32-char ID
  const match = url.match(/([a-f0-9]{32})/i);
  return match ? match[1] : url.trim();
}

export default function SetupPage() {
  const { config, save, clear } = useConfig();
  const router = useRouter();

  const [leaderName, setLeaderName] = useState("");
  const [feedbackDbId, setFeedbackDbId] = useState("");
  const [reports, setReports] = useState<ReportConfig[]>([{ ...EMPTY_REPORT }]);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (config) {
      setLeaderName(config.leaderName);
      setFeedbackDbId(config.feedbackDbId);
      setReports(config.reports.length > 0 ? config.reports : [{ ...EMPTY_REPORT }]);
    }
  }, [config]);

  function updateReport(index: number, field: keyof ReportConfig, value: string | boolean) {
    setReports((prev) => prev.map((r, i) => (i === index ? { ...r, [field]: value } : r)));
  }

  function addReport() {
    setReports((prev) => [...prev, { ...EMPTY_REPORT }]);
  }

  function removeReport(index: number) {
    setReports((prev) => prev.filter((_, i) => i !== index));
  }

  function validate(): string[] {
    const errs: string[] = [];
    if (!leaderName.trim()) errs.push("Your name is required.");
    if (!feedbackDbId.trim()) errs.push("Feedback log database ID is required.");
    if (reports.length === 0) errs.push("Add at least one direct report.");
    reports.forEach((r, i) => {
      if (!r.name.trim()) errs.push(`Report ${i + 1}: name is required.`);
    });
    return errs;
  }

  function handleSave() {
    const errs = validate();
    if (errs.length > 0) { setErrors(errs); return; }
    setSaving(true);
    const cfg: AppConfig = {
      leaderName: leaderName.trim(),
      feedbackDbId: notionDbId(feedbackDbId),
      reports: reports.map((r) => ({
        name: r.name.trim(),
        boardDbId: r.boardDbId ? notionDbId(r.boardDbId) : undefined,
        isTeamBoard: r.isTeamBoard,
      })),
    };
    save(cfg);
    router.push("/");
  }

  function handleReset() {
    if (confirm("Reset all settings? You'll need to set up again.")) {
      clear();
      setLeaderName("");
      setFeedbackDbId("");
      setReports([{ ...EMPTY_REPORT }]);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-10 py-10">
      <div>
        <h1 className="text-2xl font-bold">Setup</h1>
        <p className="text-gray-400 mt-1 text-sm">
          Configure your 1:1 Copilot. Settings are saved in your browser — each leader sets up their own.
        </p>
      </div>

      {errors.length > 0 && (
        <div className="bg-red-950 border border-red-800 text-red-300 rounded-lg px-4 py-3 text-sm space-y-1">
          {errors.map((e, i) => <div key={i}>{e}</div>)}
        </div>
      )}

      {/* Leader info */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Your details</h2>

        <Field label="Your name">
          <input
            type="text"
            value={leaderName}
            onChange={(e) => setLeaderName(e.target.value)}
            placeholder="e.g. Max"
            className={inputCls}
          />
        </Field>

        <Field
          label="Feedback log — Notion database ID or URL"
          hint="Your private database for logging skilled / overused / underskilled feedback. Only you have access."
        >
          <input
            type="text"
            value={feedbackDbId}
            onChange={(e) => setFeedbackDbId(e.target.value)}
            placeholder="https://notion.so/... or 32-char ID"
            className={inputCls}
          />
        </Field>
      </section>

      {/* Reports */}
      <section className="space-y-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Direct reports</h2>

        {reports.map((report, i) => (
          <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-300">Report {i + 1}</span>
              {reports.length > 1 && (
                <button
                  onClick={() => removeReport(i)}
                  className="text-xs text-gray-600 hover:text-red-400 transition-colors"
                >
                  Remove
                </button>
              )}
            </div>

            <Field label="Full name (must match Notion exactly)">
              <input
                type="text"
                value={report.name}
                onChange={(e) => updateReport(i, "name", e.target.value)}
                placeholder="e.g. Marthe Dupont"
                className={inputCls}
              />
            </Field>

            <Field
              label="Task board — Notion database ID or URL (optional)"
              hint="Leave blank if this person has no task board in Notion."
            >
              <input
                type="text"
                value={report.boardDbId ?? ""}
                onChange={(e) => updateReport(i, "boardDbId", e.target.value)}
                placeholder="https://notion.so/... or 32-char ID (optional)"
                className={inputCls}
              />
            </Field>

            {report.boardDbId && (
              <Field label="Board type">
                <div className="flex gap-3">
                  <button
                    onClick={() => updateReport(i, "isTeamBoard", false)}
                    className={toggleCls(report.isTeamBoard === false)}
                  >
                    Personal board
                    <span className="block text-xs font-normal opacity-70">Shows all tasks (no assignee filter)</span>
                  </button>
                  <button
                    onClick={() => updateReport(i, "isTeamBoard", true)}
                    className={toggleCls(report.isTeamBoard === true)}
                  >
                    Team board
                    <span className="block text-xs font-normal opacity-70">Filters by assignee name</span>
                  </button>
                </div>
              </Field>
            )}
          </div>
        ))}

        <button
          onClick={addReport}
          className="w-full border border-dashed border-gray-700 rounded-xl py-3 text-sm text-gray-500 hover:border-gray-500 hover:text-gray-300 transition-colors"
        >
          + Add another report
        </button>
      </section>

      {/* Actions */}
      <div className="flex items-center gap-4 pt-2">
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-yellow-400 text-gray-950 px-6 py-2.5 rounded-lg font-semibold hover:bg-yellow-300 transition-colors disabled:opacity-50"
        >
          {saving ? "Saving…" : config ? "Save changes" : "Get started"}
        </button>
        {config && (
          <button
            onClick={handleReset}
            className="text-sm text-gray-600 hover:text-red-400 transition-colors"
          >
            Reset all settings
          </button>
        )}
      </div>

      <div className="border-t border-gray-800 pt-6 text-xs text-gray-600 space-y-1">
        <p>Settings are stored in your browser only — nothing is sent to a server.</p>
        <p>The Notion API key and Claude API key are configured by your admin on the server.</p>
      </div>
    </div>
  );
}

const inputCls =
  "w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:border-yellow-500";

function toggleCls(active: boolean) {
  return `flex-1 py-2.5 px-3 rounded-lg text-sm font-medium border text-left transition-colors ${
    active
      ? "bg-yellow-900/40 border-yellow-700 text-yellow-300"
      : "bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-500"
  }`;
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs uppercase tracking-wider text-gray-500 font-medium">{label}</label>
      {children}
      {hint && <p className="text-xs text-gray-600">{hint}</p>}
    </div>
  );
}
