import { Client } from "@notionhq/client";
import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints";

const notion = new Client({ auth: process.env.NOTION_API_KEY });

export type TaskStatus = "Backlog" | "This Week" | "In Progress" | "Blocked" | "Done";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  definitionOfDone: string;
  oqrLink: string;
  dueDate: string | null;
  assignee: string;
}

export interface BoardState {
  backlog: Task[];
  thisWeek: Task[];
  inProgress: Task[];
  blocked: Task[];
  done: Task[];
}

export interface FeedbackEntry {
  id: string;
  person: string;
  value: string;
  assessment: "Skilled" | "Overused" | "Underskilled";
  behaviour: string;
  notes: string;
  date: string;
  meetingType: "Weekly" | "Monthly";
}

function extractText(prop: PageObjectResponse["properties"][string]): string {
  if (!prop) return "";
  if (prop.type === "title") return prop.title.map((t) => t.plain_text).join("");
  if (prop.type === "rich_text") return prop.rich_text.map((t) => t.plain_text).join("");
  if (prop.type === "select") return prop.select?.name ?? "";
  if (prop.type === "date") return prop.date?.start ?? "";
  if (prop.type === "url") return prop.url ?? "";
  if (prop.type === "people") return prop.people.map((p) => ("name" in p ? p.name : "")).join(", ");
  return "";
}

export async function getBoard(boardDbId: string, assigneeName?: string): Promise<BoardState> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const filter: any = assigneeName
    ? { property: "Assignee", people: { contains: assigneeName } }
    : undefined;

  const response = await notion.databases.query({
    database_id: boardDbId,
    filter,
  });

  const tasks: Task[] = (response.results as PageObjectResponse[]).map((page) => ({
    id: page.id,
    title: extractText(page.properties["Title"] ?? page.properties["Name"]),
    status: (extractText(page.properties["Status"]) as TaskStatus) || "Backlog",
    definitionOfDone: extractText(page.properties["Definition of Done"]),
    oqrLink: extractText(page.properties["OKR Link"]),
    dueDate: extractText(page.properties["Due Date"]) || null,
    assignee: extractText(page.properties["Assignee"]),
  }));

  return {
    backlog: tasks.filter((t) => t.status === "Backlog"),
    thisWeek: tasks.filter((t) => t.status === "This Week"),
    inProgress: tasks.filter((t) => t.status === "In Progress"),
    blocked: tasks.filter((t) => t.status === "Blocked"),
    done: tasks.filter((t) => t.status === "Done"),
  };
}

export async function getFeedback(
  feedbackDbId: string,
  limitToCurrentMonth = false,
  person?: string
): Promise<FeedbackEntry[]> {
  type PropertyFilter = { property: string; date?: Record<string, string>; rich_text?: Record<string, string> };
  const andFilters: PropertyFilter[] = [];

  if (limitToCurrentMonth) {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split("T")[0];
    andFilters.push({ property: "Date", date: { on_or_after: start } });
    andFilters.push({ property: "Date", date: { on_or_before: end } });
  }

  if (person) {
    andFilters.push({ property: "Person", rich_text: { contains: person } });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const filter: any = andFilters.length > 0 ? { and: andFilters } : undefined;

  const response = await notion.databases.query({
    database_id: feedbackDbId,
    filter,
    sorts: [{ property: "Date", direction: "descending" }],
  });

  return (response.results as PageObjectResponse[]).map((page) => ({
    id: page.id,
    person: extractText(page.properties["Person"]),
    value: extractText(page.properties["Value"]),
    assessment: extractText(page.properties["Assessment"]) as FeedbackEntry["assessment"],
    behaviour: extractText(page.properties["Behaviour"]),
    notes: extractText(page.properties["Notes"]),
    date: extractText(page.properties["Date"]),
    meetingType: extractText(page.properties["Meeting Type"]) as FeedbackEntry["meetingType"],
  }));
}

export async function addFeedback(
  feedbackDbId: string,
  entry: Omit<FeedbackEntry, "id">
): Promise<void> {
  await notion.pages.create({
    parent: { database_id: feedbackDbId },
    properties: {
      Person: { rich_text: [{ text: { content: entry.person } }] },
      Value: { select: { name: entry.value } },
      Assessment: { select: { name: entry.assessment } },
      Behaviour: { rich_text: [{ text: { content: entry.behaviour } }] },
      Notes: { rich_text: [{ text: { content: entry.notes } }] },
      Date: { date: { start: entry.date } },
      "Meeting Type": { select: { name: entry.meetingType } },
    },
  });
}
