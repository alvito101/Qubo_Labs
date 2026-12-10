import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { attendanceSessions } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { getSessionDetails } from "@/lib/queries";

export async function POST(req: NextRequest) {
  try {
    const user = await requireStaff();
    const body = (await req.json()) as { sessionId?: number };
    const sessionId = Number(body.sessionId || 0);

    const session = await getSessionDetails(sessionId);
    if (!session || session.staffId !== user.userId) {
      return NextResponse.json({
        success: false,
        message: "Invalid session",
      });
    }

    const db = getDb();
    await db
      .update(attendanceSessions)
      .set({
        status: "ended",
        endTime: new Date(),
      })
      .where(
        and(
          eq(attendanceSessions.sessionId, sessionId),
          eq(attendanceSessions.staffId, user.userId)
        )
      );

    return NextResponse.json({
      success: true,
      message: "Session ended successfully",
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_STAFF") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("end-session error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to end session" },
      { status: 500 }
    );
  }
}
