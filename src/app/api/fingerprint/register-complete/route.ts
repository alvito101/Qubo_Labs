import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { staff, students } from "@/db/schema";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const body = (await req.json()) as {
    credentialId?: string;
    publicKey?: string;
  };
  const credentialId = body.credentialId || "";
  const publicKey = body.publicKey || "";

  if (!credentialId) {
    return NextResponse.json({
      success: false,
      message: "Missing credential ID",
    });
  }

  const db = getDb();
  if (session.userType === "student") {
    await db
      .update(students)
      .set({
        webauthnCredentialId: credentialId,
        webauthnPublicKey: publicKey,
        fingerprintEnabled: true,
      })
      .where(eq(students.studentId, session.userId));
  } else {
    await db
      .update(staff)
      .set({
        webauthnCredentialId: credentialId,
        webauthnPublicKey: publicKey,
        fingerprintEnabled: true,
      })
      .where(eq(staff.staffId, session.userId));
  }

  return NextResponse.json({
    success: true,
    message: "Fingerprint enabled successfully",
  });
}
