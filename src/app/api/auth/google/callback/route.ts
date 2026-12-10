import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { eq, or } from "drizzle-orm";
import { getDb } from "@/db";
import { admins, schools, staff, students } from "@/db/schema";
import {
  consumeOAuthStateCookie,
  setPendingGoogleCookie,
  setSessionCookie,
} from "@/lib/auth";

export async function GET(req: NextRequest) {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const error = req.nextUrl.searchParams.get("error");

  if (error || !code || !state) {
    return NextResponse.redirect(
      new URL("/login?error=google_auth_failed", baseUrl)
    );
  }

  const expectedState = await consumeOAuthStateCookie();
  if (!expectedState || expectedState !== state) {
    return NextResponse.redirect(
      new URL("/login?error=invalid_state", baseUrl)
    );
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL("/login?error=oauth_not_configured", baseUrl)
    );
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${baseUrl}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(
        new URL("/login?error=token_exchange_failed", baseUrl)
      );
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(
        new URL("/login?error=missing_access_token", baseUrl)
      );
    }

    const userInfoRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );

    if (!userInfoRes.ok) {
      return NextResponse.redirect(
        new URL("/login?error=userinfo_failed", baseUrl)
      );
    }

    const profile = (await userInfoRes.json()) as {
      sub?: string;
      email?: string;
      name?: string;
      picture?: string;
    };

    if (!profile.sub || !profile.email) {
      return NextResponse.redirect(
        new URL("/login?error=missing_email", baseUrl)
      );
    }

    const db = getDb();
    const sessionToken = crypto.randomBytes(32).toString("hex");
    const emailLower = profile.email.toLowerCase();

    // 1. Check Admins
    const adminRows = await db
      .select({
        admin: admins,
        schoolName: schools.schoolName,
        schoolCode: schools.schoolCode,
      })
      .from(admins)
      .innerJoin(schools, eq(admins.schoolId, schools.schoolId))
      .where(
        or(eq(admins.googleId, profile.sub), eq(admins.email, emailLower))
      )
      .limit(1);

    if (adminRows[0]) {
      const { admin, schoolName, schoolCode } = adminRows[0];
      await db
        .update(admins)
        .set({
          googleId: profile.sub,
          email: emailLower,
          avatarUrl: profile.picture ?? admin.avatarUrl,
          sessionToken,
          lastLogin: new Date(),
        })
        .where(eq(admins.adminId, admin.adminId));

      await setSessionCookie({
        userId: admin.adminId,
        userType: "admin",
        schoolId: admin.schoolId,
        schoolName,
        schoolCode,
        name: admin.adminName,
        identifier: emailLower,
        email: emailLower,
        avatarUrl: profile.picture ?? admin.avatarUrl,
        sessionToken,
      });

      return NextResponse.redirect(new URL("/admin", baseUrl));
    }

    // 2. Check Staff
    const staffRows = await db
      .select({
        member: staff,
        schoolName: schools.schoolName,
        schoolCode: schools.schoolCode,
      })
      .from(staff)
      .innerJoin(schools, eq(staff.schoolId, schools.schoolId))
      .where(
        or(eq(staff.googleId, profile.sub), eq(staff.email, emailLower))
      )
      .limit(1);

    if (staffRows[0]) {
      const { member, schoolName, schoolCode } = staffRows[0];
      await db
        .update(staff)
        .set({
          googleId: profile.sub,
          email: emailLower,
          avatarUrl: profile.picture ?? member.avatarUrl,
          sessionToken,
          lastLogin: new Date(),
        })
        .where(eq(staff.staffId, member.staffId));

      await setSessionCookie({
        userId: member.staffId,
        userType: "staff",
        schoolId: member.schoolId,
        schoolName,
        schoolCode,
        name: member.staffName,
        identifier: member.staffNumber,
        department: member.department,
        email: emailLower,
        avatarUrl: profile.picture ?? member.avatarUrl,
        sessionToken,
      });

      return NextResponse.redirect(new URL("/staff", baseUrl));
    }

    // 3. Check Students
    const studentRows = await db
      .select({
        student: students,
        schoolName: schools.schoolName,
        schoolCode: schools.schoolCode,
      })
      .from(students)
      .innerJoin(schools, eq(students.schoolId, schools.schoolId))
      .where(
        or(eq(students.googleId, profile.sub), eq(students.email, emailLower))
      )
      .limit(1);

    if (studentRows[0]) {
      const { student, schoolName, schoolCode } = studentRows[0];
      await db
        .update(students)
        .set({
          googleId: profile.sub,
          email: emailLower,
          avatarUrl: profile.picture ?? student.avatarUrl,
          sessionToken,
          lastLogin: new Date(),
        })
        .where(eq(students.studentId, student.studentId));

      await setSessionCookie({
        userId: student.studentId,
        userType: "student",
        schoolId: student.schoolId,
        schoolName,
        schoolCode,
        name: student.studentName,
        identifier: student.usnNumber ?? emailLower,
        classId: student.classId,
        email: emailLower,
        avatarUrl: profile.picture ?? student.avatarUrl,
        sessionToken,
      });

      return NextResponse.redirect(new URL("/student", baseUrl));
    }

    // 4. First-time Google user -> onboarding
    await setPendingGoogleCookie({
      googleId: profile.sub,
      email: emailLower,
      name: profile.name || emailLower.split("@")[0],
      avatarUrl: profile.picture ?? null,
    });

    return NextResponse.redirect(new URL("/login/complete", baseUrl));
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return NextResponse.redirect(
      new URL("/login?error=oauth_error", baseUrl)
    );
  }
}
