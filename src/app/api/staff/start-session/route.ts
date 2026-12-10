import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { attendanceSessions } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { getSubjectDetails } from "@/lib/queries";

export async function POST(req: NextRequest) {
  try {
    const user = await requireStaff();
    const body = (await req.json()) as {
      classId?: number;
      hallId?: number;
      subjectId?: number;
      comments?: string;
    };

    const classId = Number(body.classId || 0);
    const hallId = Number(body.hallId || 0);
    const subjectId = Number(body.subjectId || 0);
    const comments = (body.comments || "").trim();

    if (!classId || !hallId || !subjectId) {
      return NextResponse.json(
        { success: false, message: "Class, hall, and subject are required" },
        { status: 400 }
      );
    }

    const db = getDb();

    // Check if there is already an active session for this class
    const existing = await db
      .select({ sessionId: attendanceSessions.sessionId })
      .from(attendanceSessions)
      .where(
        and(
          eq(attendanceSessions.classId, classId),
          eq(attendanceSessions.status, "active")
        )
      )
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json({
        success: false,
        message: "An active session already exists for this class.",
      });
    }

    const subject = await getSubjectDetails(subjectId);
    const sessionName = subject
      ? `${subject.subjectName} (${subject.subjectCode})`
      : "Attendance Session";

    const inserted = await db
      .insert(attendanceSessions)
      .values({
        schoolId: user.schoolId,
        staffId: user.userId,
        classId,
        hallId,
        subjectId,
        sessionName,
        comments: comments || null,
        status: "active",
      })
      .returning({ sessionId: attendanceSessions.sessionId });

    return NextResponse.json({
      success: true,
      sessionId: inserted[0].sessionId,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_STAFF") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("start-session error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to start session" },
      { status: 500 }
    );
  }
}
