import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { staff, students } from "@/db/schema";
import { setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const body = (await req.json()) as {
    credentialId?: string;
    userType?: "student" | "staff";
  };

  const credentialId = body.credentialId || "";
  const userType = body.userType === "staff" ? "staff" : "student";

  if (!credentialId) {
    return NextResponse.json({
      success: false,
      message: "Missing credential ID",
    });
  }

  const db = getDb();
  const sessionToken = crypto.randomBytes(32).toString("hex");

  if (userType === "student") {
    const rows = await db
      .select()
      .from(students)
      .where(
        and(
          eq(students.webauthnCredentialId, credentialId),
          eq(students.fingerprintEnabled, true)
        )
      )
      .limit(1);

    const student = rows[0];
    if (!student) {
      return NextResponse.json({
        success: false,
        message: "Fingerprint authentication failed",
      });
    }

    await db
      .update(students)
      .set({ sessionToken, lastLogin: new Date() })
      .where(eq(students.studentId, student.studentId));

    await setSessionCookie({
      userId: student.studentId,
      userType: "student",
      schoolId: student.schoolId,
      name: student.studentName,
      identifier: student.usnNumber ?? student.email ?? "",
      classId: student.classId,
      email: student.email,
      avatarUrl: student.avatarUrl,
      sessionToken,
    });

    return NextResponse.json({ success: true, redirect: "/student" });
  }

  const rows = await db
    .select()
    .from(staff)
    .where(
      and(
        eq(staff.webauthnCredentialId, credentialId),
        eq(staff.fingerprintEnabled, true)
      )
    )
    .limit(1);

  const member = rows[0];
  if (!member) {
    return NextResponse.json({
      success: false,
      message: "Fingerprint authentication failed",
    });
  }

  await db
    .update(staff)
    .set({ sessionToken, lastLogin: new Date() })
    .where(eq(staff.staffId, member.staffId));

  await setSessionCookie({
    userId: member.staffId,
    userType: "staff",
    schoolId: member.schoolId,
    name: member.staffName,
    identifier: member.staffNumber,
    department: member.department,
    email: member.email,
    avatarUrl: member.avatarUrl,
    sessionToken,
  });

  return NextResponse.json({ success: true, redirect: "/staff" });
}
