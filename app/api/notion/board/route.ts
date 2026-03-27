import { NextRequest, NextResponse } from "next/server";
import { getBoard } from "@/lib/notion";

export async function POST(request: NextRequest) {
  const { report, boardDbId, isTeamBoard } = await request.json();
  if (!boardDbId) return NextResponse.json({ backlog: [], thisWeek: [], inProgress: [], blocked: [], done: [] });
  const board = await getBoard(boardDbId, isTeamBoard ? report : undefined);
  return NextResponse.json(board);
}
