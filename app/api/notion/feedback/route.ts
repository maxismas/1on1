import { NextRequest, NextResponse } from "next/server";
import { getFeedback, addFeedback } from "@/lib/notion";

export async function POST(request: NextRequest) {
  const body = await request.json();
  if (body._action === "list") {
    const entries = await getFeedback(body.feedbackDbId, body.currentMonth, body.person);
    return NextResponse.json(entries);
  }
  await addFeedback(body.feedbackDbId, body.entry);
  return NextResponse.json({ ok: true });
}
