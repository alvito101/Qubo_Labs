import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { attendanceRecords, seminarSeats } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { generateVerificationCode, getSessionDetails } from "@/lib/queries";

export async function POST(req: NextRequest) {
  try {
    const user = await requireStaff();
    const body = (await req.json()) as {
      sessionId?: number;
      studentId?: number;
    };

    const sessionId = Number(body.sessionId || 0);
    const studentId = Number(body.studentId || 0);

    const session = await getSessionDetails(sessionId);
    if (!session || session.staffId !== user.userId) {
      return NextResponse.json({
        success: false,
        message: "Invalid session",
      });
    }

    const db = getDb();
    const existing = await db
      .select({ recordId: attendanceRecords.recordId })
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.sessionId, sessionId),
          eq(attendanceRecords.studentId, studentId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json({
        success: false,
        message: "Student has already marked attendance",
      });
    }

    const manualRows = await db
      .select({ seatId: seminarSeats.seatId })
      .from(seminarSeats)
      .where(
        and(
          eq(seminarSeats.hallId, session.hallId),
          eq(seminarSeats.seatNumber, "MANUAL")
        )
      )
      .limit(1);

    let manualSeatId = manualRows[0]?.seatId;
    if (!manualSeatId) {
      const inserted = await db
        .insert(seminarSeats)
        .values({
          hallId: session.hallId,
          seatNumber: "MANUAL",
          rowNumber: 0,
          seatPosition: 0,
          qrCode: `MANUAL_${session.hallId}`,
        })
        .returning({ seatId: seminarSeats.seatId });
      manualSeatId = inserted[0].seatId;
    }

    const verificationCode = generateVerificationCode();

    await db.insert(attendanceRecords).values({
      sessionId,
      studentId,
      seatId: manualSeatId,
      verificationCode,
      status: "verified",
      noNeighbours: true,
      verifiedAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      message: "Manual attendance marked successfully",
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_STAFF") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("mark-manual-attendance error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to mark attendance" },
      { status: 500 }
    );
  }
}
