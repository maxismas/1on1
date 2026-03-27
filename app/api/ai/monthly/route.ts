import { NextRequest, NextResponse } from "next/server";
import { getBoard, getFeedback } from "@/lib/notion";
import { generateMonthlySummary } from "@/lib/claude";

export async function POST(request: NextRequest) {
  const { report, boardDbId, isTeamBoard, feedbackDbId } = await request.json();
  const [board, monthlyFeedback] = await Promise.all([
    getBoard(boardDbId, isTeamBoard ? report : undefined),
    getFeedback(feedbackDbId, true, report),
  ]);
  const summary = await generateMonthlySummary(board, monthlyFeedback, report);
  return NextResponse.json(summary);
}
