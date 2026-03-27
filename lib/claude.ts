import Anthropic from "@anthropic-ai/sdk";
import { getLunarRailsContext } from "./context";
import { getCurrentValueFocus, getMonthName } from "./values";
import type { BoardState, FeedbackEntry } from "./notion";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface PrepBrief {
  boardSummary: string;
  blockersToAddress: string[];
  coachingQuestions: string[];
  valueFocus: {
    value: string;
    prompt: string;
  };
  oqrAlignment: {
    aligned: string[];
    unaligned: string[];
  };
}

export interface MonthlySummary {
  deliverySummary: string;
  valuesFeedbackSummary: string;
  oqrContribution: string;
  growthEdge: string;
  nextMonthObjectives: string[];
}

function boardToText(board: BoardState): string {
  const fmt = (tasks: typeof board.inProgress) =>
    tasks.length === 0
      ? "  (none)"
      : tasks.map((t) => `  - ${t.title}${t.oqrLink ? ` [OKR: ${t.oqrLink}]` : ""}${t.status === "Blocked" ? " ⚠️ BLOCKED" : ""}${t.definitionOfDone ? ` | Done when: ${t.definitionOfDone}` : ""}`).join("\n");

  return `IN PROGRESS:\n${fmt(board.inProgress)}\n\nBLOCKED:\n${fmt(board.blocked)}\n\nTHIS WEEK:\n${fmt(board.thisWeek)}\n\nDONE (recent):\n${fmt(board.done.slice(0, 5))}\n\nBACKLOG:\n${fmt(board.backlog.slice(0, 10))}`;
}

function feedbackToText(entries: FeedbackEntry[]): string {
  if (entries.length === 0) return "No feedback logged yet.";
  return entries
    .map((e) => `[${e.date}] ${e.value} — ${e.assessment}: ${e.behaviour}${e.notes ? ` (${e.notes})` : ""}`)
    .join("\n");
}

export async function generateBrief(
  board: BoardState,
  recentFeedback: FeedbackEntry[],
  reportName?: string
): Promise<PrepBrief> {
  const context = getLunarRailsContext();
  const valueFocus = getCurrentValueFocus();
  const month = getMonthName();
  reportName = reportName ?? "the direct report";

  const prompt = `You are helping Max, a department lead at Lunar Rails, prepare for a weekly 1:1 with ${reportName}.

BOARD STATE:
${boardToText(board)}

RECENT FEEDBACK HISTORY (last 3 entries):
${feedbackToText(recentFeedback.slice(0, 3))}

VALUE FOCUS THIS MONTH (${month}): ${valueFocus}

Generate a structured 1:1 prep brief. Return valid JSON matching this exact shape:
{
  "boardSummary": "2-3 sentence summary of board state and overall momentum",
  "blockersToAddress": ["specific blocker 1", "specific blocker 2"],
  "coachingQuestions": ["question 1", "question 2", "question 3"],
  "valueFocus": {
    "value": "${valueFocus}",
    "prompt": "A specific question or observation to raise about this value based on board patterns and feedback history, using skilled/overused/underskilled framing"
  },
  "oqrAlignment": {
    "aligned": ["task title — OKR it connects to"],
    "unaligned": ["task title with no clear OKR connection"]
  }
}

Use Lunar Rails values language throughout. Coaching questions should be specific to what's on the board, not generic. Return only the JSON object, no markdown.`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: `You are an expert leadership coach familiar with the Lunar Rails values and performance framework. Here is the full company context:\n\n${context}`,
    messages: [{ role: "user", content: prompt }],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "{}";
  return JSON.parse(text) as PrepBrief;
}

export async function generateMonthlySummary(
  board: BoardState,
  monthlyFeedback: FeedbackEntry[],
  reportName?: string
): Promise<MonthlySummary> {
  const context = getLunarRailsContext();
  const month = getMonthName();
  reportName = reportName ?? "the direct report";

  const prompt = `You are helping Max, a department lead at Lunar Rails, prepare for a monthly sync with ${reportName}.

COMPLETED THIS MONTH (Done column):
${boardToText({ ...board, inProgress: [], blocked: [], thisWeek: [], backlog: [] })}

FEEDBACK LOGGED THIS MONTH:
${feedbackToText(monthlyFeedback)}

MONTH: ${month}

Generate a monthly sync summary. Return valid JSON matching this exact shape:
{
  "deliverySummary": "What was delivered this month — be specific about tasks completed and their OKR connections",
  "valuesFeedbackSummary": "Patterns observed in values and behaviours this month, using skilled/overused/underskilled language",
  "oqrContribution": "How this month's work contributed to the 2026 OKRs",
  "growthEdge": "The key development area to focus on next month, grounded in feedback patterns",
  "nextMonthObjectives": ["objective 1", "objective 2"]
}

Return only the JSON object, no markdown.`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: `You are an expert leadership coach familiar with the Lunar Rails values and performance framework. Here is the full company context:\n\n${context}`,
    messages: [{ role: "user", content: prompt }],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "{}";
  return JSON.parse(text) as MonthlySummary;
}
