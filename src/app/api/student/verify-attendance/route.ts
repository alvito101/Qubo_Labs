import { NextRequest, NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { getDb } from "@/db";
import { attendanceRecords, seminarSeats } from "@/db/schema";
import { requireStudent } from "@/lib/auth";
import {
  getActiveSession,
  getStudentAttendanceRecord,
} from "@/lib/queries";

export async function POST(req: NextRequest) {
  try {
    const user = await requireStudent();
    if (!user.classId) {
      return NextResponse.json(
        { success: false, message: "Student class is not assigned" },
        { status: 400 }
      );
    }

    const body = (await req.json()) as {
      sessionId?: number;
      neighborCode?: string;
      noNeighbours?: boolean;
    };

    const sessionId = Number(body.sessionId || 0);
    const neighborCode = (body.neighborCode || "").trim();
    const noNeighbours = Boolean(body.noNeighbours);

    const activeSession = await getActiveSession(user.classId);
    if (!activeSession || activeSession.sessionId !== sessionId) {
      return NextResponse.json({
        success: false,
        message: "Invalid or inactive session",
      });
    }

    const myRecord = await getStudentAttendanceRecord(sessionId, user.userId);
    if (!myRecord) {
      return NextResponse.json({
        success: false,
        message: "You have not scanned a QR code yet",
      });
    }

    if (myRecord.status === "verified") {
      return NextResponse.json({
        success: false,
        message: "Your attendance is already verified",
      });
    }

    const db = getDb();

    if (noNeighbours) {
      await db
        .update(attendanceRecords)
        .set({ noNeighbours: true })
        .where(eq(attendanceRecords.recordId, myRecord.recordId));

      return NextResponse.json({
        success: true,
        message: "Attendance marked successfully",
      });
    }

    if (!neighborCode) {
      return NextResponse.json({
        success: false,
        message: "Please enter your neighbor's code",
      });
    }

    const mySeatRows = await db
      .select({
        rowNumber: seminarSeats.rowNumber,
        seatPosition: seminarSeats.seatPosition,
      })
      .from(attendanceRecords)
      .innerJoin(seminarSeats, eq(attendanceRecords.seatId, seminarSeats.seatId))
      .where(eq(attendanceRecords.recordId, myRecord.recordId))
      .limit(1);

    const mySeat = mySeatRows[0];
    if (!mySeat) {
      return NextResponse.json({
        success: false,
        message: "Could not find your seat information",
      });
    }

    const neighborRows = await db
      .select({
        recordId: attendanceRecords.recordId,
        studentId: attendanceRecords.studentId,
        rowNumber: seminarSeats.rowNumber,
        seatPosition: seminarSeats.seatPosition,
      })
      .from(attendanceRecords)
      .innerJoin(seminarSeats, eq(attendanceRecords.seatId, seminarSeats.seatId))
      .where(
        and(
          eq(attendanceRecords.sessionId, sessionId),
          eq(attendanceRecords.verificationCode, neighborCode),
          ne(attendanceRecords.studentId, user.userId)
        )
      )
      .limit(1);

    const neighborRecord = neighborRows[0];
    if (!neighborRecord) {
      return NextResponse.json({
        success: false,
        message: "Invalid verification code. Please check and try again.",
      });
    }

    if (neighborRecord.rowNumber !== mySeat.rowNumber) {
      return NextResponse.json({
        success: false,
        message: "You can only verify with neighbors in the same row.",
      });
    }

    const positionDiff = Math.abs(
      neighborRecord.seatPosition - mySeat.seatPosition
    );
    if (positionDiff !== 1) {
      return NextResponse.json({
        success: false,
        message:
          "You can only verify with your immediate left or right neighbor.",
      });
    }

    const now = new Date();

    await db
      .update(attendanceRecords)
      .set({
        status: "verified",
        verifiedAt: now,
        verifiedByStudentId: neighborRecord.studentId,
      })
      .where(eq(attendanceRecords.recordId, myRecord.recordId));

    await db
      .update(attendanceRecords)
      .set({
        status: "verified",
        verifiedAt: now,
        verifiedByStudentId: user.userId,
      })
      .where(eq(attendanceRecords.recordId, neighborRecord.recordId));

    return NextResponse.json({
      success: true,
      message: "Attendance verified successfully",
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_STUDENT") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("verify-attendance error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to verify attendance" },
      { status: 500 }
    );
  }
}
