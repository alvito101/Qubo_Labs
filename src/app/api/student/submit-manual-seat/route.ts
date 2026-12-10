import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { attendanceRecords, seminarSeats } from "@/db/schema";
import { requireStudent } from "@/lib/auth";
import {
  generateVerificationCode,
  getActiveSession,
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
      seatNumber?: string;
      entryType?: "manual_seat" | "no_qr";
    };

    const sessionId = Number(body.sessionId || 0);
    const entryType = body.entryType;
    const seatNumber = (body.seatNumber || "").trim().toUpperCase();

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

    const db = getDb();

    if (entryType === "manual_seat") {
      if (!seatNumber) {
        return NextResponse.json({
          success: false,
          message: "Seat number is required",
        });
      }

      const seatRows = await db
        .select({ seatId: seminarSeats.seatId })
        .from(seminarSeats)
        .where(
          and(
            eq(seminarSeats.seatNumber, seatNumber),
            eq(seminarSeats.hallId, activeSession.hallId)
          )
        )
        .limit(1);

      if (!seatRows[0]) {
        return NextResponse.json({
          success: false,
          message: "Invalid seat number for this hall",
        });
      }

      const occupied = await db
        .select({ recordId: attendanceRecords.recordId })
        .from(attendanceRecords)
        .where(
          and(
            eq(attendanceRecords.sessionId, sessionId),
            eq(attendanceRecords.seatId, seatRows[0].seatId)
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
        seatId: seatRows[0].seatId,
        verificationCode,
        status: "scanned",
        noNeighbours: true,
      });

      return NextResponse.json({
        success: true,
        message:
          "Attendance marked successfully. Please wait for staff verification.",
      });
    }

    if (entryType === "no_qr") {
      const virtualRows = await db
        .select({ seatId: seminarSeats.seatId })
        .from(seminarSeats)
        .where(
          and(
            eq(seminarSeats.hallId, activeSession.hallId),
            eq(seminarSeats.seatNumber, "VIRTUAL")
          )
        )
        .limit(1);

      let virtualSeatId = virtualRows[0]?.seatId;
      if (!virtualSeatId) {
        const inserted = await db
          .insert(seminarSeats)
          .values({
            hallId: activeSession.hallId,
            seatNumber: "VIRTUAL",
            rowNumber: 0,
            seatPosition: 0,
            qrCode: `VIRTUAL_${activeSession.hallId}`,
          })
          .returning({ seatId: seminarSeats.seatId });
        virtualSeatId = inserted[0].seatId;
      }

      const verificationCode = generateVerificationCode();

      await db.insert(attendanceRecords).values({
        sessionId,
        studentId: user.userId,
        seatId: virtualSeatId,
        verificationCode,
        status: "scanned",
        noNeighbours: true,
      });

      return NextResponse.json({
        success: true,
        message:
          "Your presence has been recorded. Please wait for staff verification.",
      });
    }

    return NextResponse.json({
      success: false,
      message: "Invalid entry type",
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_STUDENT") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("submit-manual-seat error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to record attendance" },
      { status: 500 }
    );
  }
}
