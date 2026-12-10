import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { staff, students } from "@/db/schema";

export async function POST(req: NextRequest) {
  const body = (await req.json()) as {
    username?: string;
    userType?: "student" | "staff";
  };

  const username = (body.username || "").trim().toUpperCase();
  const userType = body.userType === "staff" ? "staff" : "student";

  if (!username) {
    return NextResponse.json({
      success: false,
      message: "Identifier is required",
    });
  }

  const db = getDb();
  let credentialId: string | null = null;

  if (userType === "student") {
    const rows = await db
      .select({
        webauthnCredentialId: students.webauthnCredentialId,
      })
      .from(students)
      .where(
        and(
          eq(students.usnNumber, username),
          eq(students.fingerprintEnabled, true)
        )
      )
      .limit(1);
    credentialId = rows[0]?.webauthnCredentialId ?? null;
  } else {
    const rows = await db
      .select({
        webauthnCredentialId: staff.webauthnCredentialId,
      })
      .from(staff)
      .where(
        and(
          eq(staff.staffNumber, username),
          eq(staff.fingerprintEnabled, true)
        )
      )
      .limit(1);
    credentialId = rows[0]?.webauthnCredentialId ?? null;
  }

  if (!credentialId) {
    return NextResponse.json({
      success: false,
      message: "Fingerprint not enabled for this user",
    });
  }

  return NextResponse.json({
    success: true,
    options: {
      challenge: crypto.randomBytes(32).toString("hex"),
      rpId: req.nextUrl.hostname,
      allowCredentials: [{ type: "public-key", id: credentialId }],
      userVerification: "required",
      timeout: 60000,
    },
  });
}
