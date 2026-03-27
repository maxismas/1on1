import { NextRequest, NextResponse } from "next/server";
import { getBoard, getFeedback } from "@/lib/notion";
import { generateBrief } from "@/lib/claude";

export async function POST(request: NextRequest) {
  const { report, boardDbId, isTeamBoard, feedbackDbId } = await request.json();
  const [board, recentFeedback] = await Promise.all([
    getBoard(boardDbId, isTeamBoard ? report : undefined),
    getFeedback(feedbackDbId, false, report),
  ]);
  const brief = await generateBrief(board, recentFeedback, report);
  return NextResponse.json(brief);
}
