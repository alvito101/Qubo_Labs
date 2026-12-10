import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { attendanceRecords, attendanceSessions } from "@/db/schema";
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

    if (session.status !== "active") {
      return NextResponse.json({
        success: false,
        message: "Session is not active",
      });
    }

    const db = getDb();
    await db
      .delete(attendanceRecords)
      .where(eq(attendanceRecords.sessionId, sessionId));
    await db
      .delete(attendanceSessions)
      .where(eq(attendanceSessions.sessionId, sessionId));

    return NextResponse.json({
      success: true,
      message: "Session cancelled successfully",
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_STAFF") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("cancel-session error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to cancel session" },
      { status: 500 }
    );
  }
}
