import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { attendanceRecords } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { getSessionDetails } from "@/lib/queries";

export async function POST(req: NextRequest) {
  try {
    const user = await requireStaff();
    const body = (await req.json()) as {
      sessionId?: number;
      studentId?: number;
      action?: "approve" | "reject";
    };

    const sessionId = Number(body.sessionId || 0);
    const studentId = Number(body.studentId || 0);
    const action = body.action;

    const session = await getSessionDetails(sessionId);
    if (!session || session.staffId !== user.userId) {
      return NextResponse.json({
        success: false,
        message: "Invalid session",
      });
    }

    if (action !== "approve" && action !== "reject") {
      return NextResponse.json({
        success: false,
        message: "Invalid action",
      });
    }

    const db = getDb();
    const rows = await db
      .select()
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.sessionId, sessionId),
          eq(attendanceRecords.studentId, studentId)
        )
      )
      .limit(1);

    const record = rows[0];
    if (!record) {
      return NextResponse.json({
        success: false,
        message: "Attendance record not found",
      });
    }

    if (!record.noNeighbours) {
      return NextResponse.json({
        success: false,
        message:
          "This student can only be verified through neighbor verification",
      });
    }

    if (record.status === "verified") {
      return NextResponse.json({
        success: false,
        message: "This student is already verified",
      });
    }

    if (action === "approve") {
      await db
        .update(attendanceRecords)
        .set({
          status: "verified",
          verifiedAt: new Date(),
          verifiedByStudentId: null,
        })
        .where(eq(attendanceRecords.recordId, record.recordId));

      return NextResponse.json({
        success: true,
        message: "Student attendance approved successfully",
      });
    }

    await db
      .delete(attendanceRecords)
      .where(eq(attendanceRecords.recordId, record.recordId));

    return NextResponse.json({
      success: true,
      message: "Student attendance rejected successfully",
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_STAFF") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("manual-verify error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to verify attendance" },
      { status: 500 }
    );
  }
}
