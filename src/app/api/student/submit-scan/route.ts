import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { attendanceRecords, attendanceSessions } from "@/db/schema";
import { requireStudent } from "@/lib/auth";
import {
  generateVerificationCode,
  getActiveSession,
  getSeatByQRCode,
  hasMarkedAttendance,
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
      qrCode?: string;
    };
    const sessionId = Number(body.sessionId || 0);
    const qrCode = (body.qrCode || "").trim();

    const activeSession = await getActiveSession(user.classId);
    if (!activeSession || activeSession.sessionId !== sessionId) {
      return NextResponse.json({
        success: false,
        message: "Invalid or inactive session",
      });
    }

    if (await hasMarkedAttendance(sessionId, user.userId)) {
      return NextResponse.json({
        success: false,
        message: "You have already marked attendance for this session",
      });
    }

    const seat = await getSeatByQRCode(qrCode);
    if (!seat) {
      return NextResponse.json({
        success: false,
        message: "Invalid QR code",
      });
    }

    const db = getDb();
    const sessionRow = await db
      .select({ hallId: attendanceSessions.hallId })
      .from(attendanceSessions)
      .where(eq(attendanceSessions.sessionId, sessionId))
      .limit(1);

    if (!sessionRow[0] || seat.hallId !== sessionRow[0].hallId) {
      return NextResponse.json({
        success: false,
        message:
          "This QR code is not for the correct seminar hall. Please scan the correct QR code.",
      });
    }

    const occupied = await db
      .select({ recordId: attendanceRecords.recordId })
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.sessionId, sessionId),
          eq(attendanceRecords.seatId, seat.seatId)
        )
      )
      .limit(1);

    if (occupied.length > 0) {
      return NextResponse.json({
        success: false,
        message: "This seat is already occupied",
      });
    }

    const verificationCode = generateVerificationCode();

    await db.insert(attendanceRecords).values({
      sessionId,
      studentId: user.userId,
      seatId: seat.seatId,
      verificationCode,
      status: "scanned",
    });

    return NextResponse.json({
      success: true,
      verificationCode,
      seatNumber: seat.seatNumber,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_STUDENT") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("submit-scan error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to record attendance" },
      { status: 500 }
    );
  }
}
