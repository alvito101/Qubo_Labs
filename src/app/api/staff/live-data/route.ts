import { NextRequest, NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { attendanceRecords, seminarSeats, students } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { getSessionDetails } from "@/lib/queries";

export async function GET(req: NextRequest) {
  try {
    const user = await requireStaff();
    const sessionId = Number(req.nextUrl.searchParams.get("session_id") || 0);

    const session = await getSessionDetails(sessionId);
    if (!session || session.staffId !== user.userId) {
      return NextResponse.json({
        success: false,
        message: "Invalid session",
      });
    }

    const db = getDb();

    const allStudents = await db
      .select({
        studentId: students.studentId,
        usnNumber: students.usnNumber,
        studentName: students.studentName,
      })
      .from(students)
      .where(eq(students.classId, session.classId))
      .orderBy(asc(students.usnNumber));

    const records = await db
      .select({
        recordId: attendanceRecords.recordId,
        sessionId: attendanceRecords.sessionId,
        studentId: attendanceRecords.studentId,
        seatId: attendanceRecords.seatId,
        verificationCode: attendanceRecords.verificationCode,
        scannedAt: attendanceRecords.scannedAt,
        verifiedAt: attendanceRecords.verifiedAt,
        verifiedByStudentId: attendanceRecords.verifiedByStudentId,
        noNeighbours: attendanceRecords.noNeighbours,
        status: attendanceRecords.status,
        rawSeatNumber: seminarSeats.seatNumber,
        rowNumber: seminarSeats.rowNumber,
        seatPosition: seminarSeats.seatPosition,
        studentName: students.studentName,
        usnNumber: students.usnNumber,
      })
      .from(attendanceRecords)
      .leftJoin(seminarSeats, eq(attendanceRecords.seatId, seminarSeats.seatId))
      .innerJoin(students, eq(attendanceRecords.studentId, students.studentId))
      .where(eq(attendanceRecords.sessionId, sessionId));

    const attendanceData = records.map((r) => ({
      ...r,
      seatNumber:
        r.rawSeatNumber === "VIRTUAL"
          ? "N/A"
          : r.rawSeatNumber === "MANUAL"
            ? "MANUAL"
            : (r.rawSeatNumber ?? "-"),
    }));

    const attendanceMap = new Map(
      attendanceData.map((r) => [r.studentId, r])
    );

    const completeList = allStudents.map((st) => {
      const rec = attendanceMap.get(st.studentId);
      if (rec) {
        return {
          studentId: st.studentId,
          usnNumber: st.usnNumber ?? "-",
          studentName: st.studentName,
          seatNumber: rec.seatNumber,
          status: rec.status,
          noNeighbours: rec.noNeighbours,
          marked: true,
        };
      }
      return {
        studentId: st.studentId,
        usnNumber: st.usnNumber ?? "-",
        studentName: st.studentName,
        seatNumber: "-",
        status: "not_marked" as const,
        noNeighbours: false,
        marked: false,
      };
    });

    const totalStudents = allStudents.length;
    const totalMarked = attendanceData.length;
    const totalVerified = attendanceData.filter(
      (r) => r.status === "verified"
    ).length;
    const totalNotMarked = totalStudents - totalMarked;

    return NextResponse.json({
      success: true,
      attendance: attendanceData,
      completeList,
      stats: {
        totalStudents,
        totalMarked,
        totalScanned: totalMarked,
        totalVerified,
        totalNotMarked,
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_STAFF") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("live-data error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to fetch live data" },
      { status: 500 }
    );
  }
}
