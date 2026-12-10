import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  admins,
  schools,
  staff,
  students,
  studentSubjects,
  subjects,
} from "@/db/schema";
import {
  clearPendingGoogleCookie,
  getPendingGoogleCookie,
  setSessionCookie,
} from "@/lib/auth";

function generateSchoolCode(name: string): string {
  const prefix =
    name
      .replace(/[^a-zA-Z0-9]/g, "")
      .toUpperCase()
      .slice(0, 5) || "QUBO";
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${suffix}`;
}

export async function POST(req: NextRequest) {
  const pending = await getPendingGoogleCookie();
  if (!pending) {
    return NextResponse.json(
      {
        success: false,
        message: "Google sign-in session expired. Please try again.",
      },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as {
      role?: "admin" | "student" | "staff";
      name?: string;
      schoolId?: number;
      schoolName?: string;
      schoolCode?: string;
      identifier?: string;
      classId?: number;
      department?: string;
    };

    const role = body.role;
    const name = (body.name || pending.name || "").trim();

    if (role !== "admin" && role !== "student" && role !== "staff") {
      return NextResponse.json(
        { success: false, message: "Please select Admin, Teacher, or Student." },
        { status: 400 }
      );
    }

    if (!name) {
      return NextResponse.json(
        { success: false, message: "Please enter your name." },
        { status: 400 }
      );
    }

    const db = getDb();
    const sessionToken = crypto.randomBytes(32).toString("hex");
    const emailLower = pending.email.toLowerCase();

    // 1. Admin Registration (creates a new school)
    if (role === "admin") {
      const schoolName = (body.schoolName || "").trim();
      if (!schoolName) {
        return NextResponse.json(
          { success: false, message: "Please enter your school name." },
          { status: 400 }
        );
      }

      const desiredCode = (body.schoolCode || "")
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9-]/g, "");
      const schoolCode = desiredCode || generateSchoolCode(schoolName);

      const existingCode = await db
        .select({ schoolId: schools.schoolId })
        .from(schools)
        .where(eq(schools.schoolCode, schoolCode))
        .limit(1);

      if (existingCode.length > 0) {
        return NextResponse.json(
          {
            success: false,
            message:
              "That School Code is already taken. Please choose another or leave it blank to auto-generate.",
          },
          { status: 400 }
        );
      }

      const [createdSchool] = await db
        .insert(schools)
        .values({ schoolName, schoolCode })
        .returning();

      const [createdAdmin] = await db
        .insert(admins)
        .values({
          schoolId: createdSchool.schoolId,
          adminName: name,
          email: emailLower,
          googleId: pending.googleId,
          avatarUrl: pending.avatarUrl ?? null,
          sessionToken,
          lastLogin: new Date(),
        })
        .returning();

      await setSessionCookie({
        userId: createdAdmin.adminId,
        userType: "admin",
        schoolId: createdSchool.schoolId,
        schoolName: createdSchool.schoolName,
        schoolCode: createdSchool.schoolCode,
        name: createdAdmin.adminName,
        identifier: emailLower,
        email: emailLower,
        avatarUrl: createdAdmin.avatarUrl,
        sessionToken,
      });

      await clearPendingGoogleCookie();
      return NextResponse.json({ success: true, redirect: "/admin" });
    }

    // 2. Student or Staff joining an existing school
    const schoolId = Number(body.schoolId);
    if (!schoolId) {
      return NextResponse.json(
        { success: false, message: "Please select a school." },
        { status: 400 }
      );
    }

    const schoolRows = await db
      .select()
      .from(schools)
      .where(eq(schools.schoolId, schoolId))
      .limit(1);
    const school = schoolRows[0];
    if (!school) {
      return NextResponse.json(
        { success: false, message: "Selected school was not found." },
        { status: 404 }
      );
    }

    const identifier = (body.identifier || "").trim().toUpperCase();
    if (!identifier) {
      return NextResponse.json(
        {
          success: false,
          message:
            role === "student"
              ? "Please enter your USN / Roll Number."
              : "Please enter your Staff ID.",
        },
        { status: 400 }
      );
    }

    if (role === "student") {
      const classId = Number(body.classId);
      if (!classId) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Please select your class. If none exist yet, ask your School Admin to add a class first.",
          },
          { status: 400 }
        );
      }

      const existing = await db
        .select()
        .from(students)
        .where(
          and(
            eq(students.schoolId, schoolId),
            eq(students.usnNumber, identifier)
          )
        )
        .limit(1);

      let studentRecord = existing[0];

      if (studentRecord) {
        const [updated] = await db
          .update(students)
          .set({
            googleId: pending.googleId,
            email: emailLower,
            avatarUrl: pending.avatarUrl ?? studentRecord.avatarUrl,
            studentName: name,
            classId,
            sessionToken,
            lastLogin: new Date(),
          })
          .where(eq(students.studentId, studentRecord.studentId))
          .returning();
        studentRecord = updated;
      } else {
        const [inserted] = await db
          .insert(students)
          .values({
            schoolId,
            usnNumber: identifier,
            studentName: name,
            email: emailLower,
            googleId: pending.googleId,
            avatarUrl: pending.avatarUrl ?? null,
            classId,
            sessionToken,
            lastLogin: new Date(),
          })
          .returning();
        studentRecord = inserted;

        const schoolSubjects = await db
          .select()
          .from(subjects)
          .where(eq(subjects.schoolId, schoolId));

        if (schoolSubjects.length > 0) {
          await db.insert(studentSubjects).values(
            schoolSubjects.map((sub) => ({
              studentId: studentRecord.studentId,
              subjectId: sub.subjectId,
            }))
          );
        }
      }

      await setSessionCookie({
        userId: studentRecord.studentId,
        userType: "student",
        schoolId,
        schoolName: school.schoolName,
        schoolCode: school.schoolCode,
        name: studentRecord.studentName,
        identifier: studentRecord.usnNumber ?? emailLower,
        classId: studentRecord.classId,
        email: studentRecord.email,
        avatarUrl: studentRecord.avatarUrl,
        sessionToken,
      });

      await clearPendingGoogleCookie();
      return NextResponse.json({ success: true, redirect: "/student" });
    }

    // Staff
    const existingStaff = await db
      .select()
      .from(staff)
      .where(
        and(eq(staff.schoolId, schoolId), eq(staff.staffNumber, identifier))
      )
      .limit(1);

    let staffRecord = existingStaff[0];
    const department = (body.department || "General").trim();

    if (staffRecord) {
      const [updated] = await db
        .update(staff)
        .set({
          googleId: pending.googleId,
          email: emailLower,
          avatarUrl: pending.avatarUrl ?? staffRecord.avatarUrl,
          staffName: name,
          department: department || staffRecord.department,
          sessionToken,
          lastLogin: new Date(),
        })
        .where(eq(staff.staffId, staffRecord.staffId))
        .returning();
      staffRecord = updated;
    } else {
      const [inserted] = await db
        .insert(staff)
        .values({
          schoolId,
          staffNumber: identifier,
          staffName: name,
          email: emailLower,
          googleId: pending.googleId,
          avatarUrl: pending.avatarUrl ?? null,
          department,
          sessionToken,
          lastLogin: new Date(),
        })
        .returning();
      staffRecord = inserted;
    }

    await setSessionCookie({
      userId: staffRecord.staffId,
      userType: "staff",
      schoolId,
      schoolName: school.schoolName,
      schoolCode: school.schoolCode,
      name: staffRecord.staffName,
      identifier: staffRecord.staffNumber,
      department: staffRecord.department,
      email: staffRecord.email,
      avatarUrl: staffRecord.avatarUrl,
      sessionToken,
    });

    await clearPendingGoogleCookie();
    return NextResponse.json({ success: true, redirect: "/staff" });
  } catch (err) {
    console.error("Onboarding error:", err);
    return NextResponse.json(
      { success: false, message: "Could not complete profile setup." },
      { status: 500 }
    );
  }
}
