import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { students, studentSubjects, subjects } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = (await req.json()) as {
      subjectCode?: string;
      subjectName?: string;
      subjectType?: "theory" | "lab" | "project" | "activity";
    };

    const subjectCode = (body.subjectCode || "").trim().toUpperCase();
    const subjectName = (body.subjectName || "").trim();
    const subjectType = body.subjectType || "theory";

    if (!subjectCode || !subjectName) {
      return NextResponse.json(
        { success: false, message: "Subject code and name are required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const [created] = await db
      .insert(subjects)
      .values({
        schoolId: admin.schoolId,
        subjectCode,
        subjectName,
        subjectType,
      })
      .returning();

    // Auto-enroll existing students in this school so attendance summary works immediately
    const schoolStudents = await db
      .select({ studentId: students.studentId })
      .from(students)
      .where(eq(students.schoolId, admin.schoolId));

    if (schoolStudents.length > 0) {
      await db.insert(studentSubjects).values(
        schoolStudents.map((st) => ({
          studentId: st.studentId,
          subjectId: created.subjectId,
        }))
      );
    }

    return NextResponse.json({ success: true, item: created });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("admin subjects POST error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to create subject" },
      { status: 500 }
    );
  }
}
