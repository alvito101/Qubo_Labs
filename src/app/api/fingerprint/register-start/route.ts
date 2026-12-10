import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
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

  const db = getDb();
  const challenge = crypto.randomBytes(32).toString("hex");

  let name = session.name;
  let identifier = session.identifier;

  if (session.userType === "student") {
    const rows = await db
      .select({
        studentName: students.studentName,
        usnNumber: students.usnNumber,
      })
      .from(students)
      .where(eq(students.studentId, session.userId))
      .limit(1);
    if (!rows[0]) {
      return NextResponse.json({ success: false, message: "User not found" });
    }
    name = rows[0].studentName;
    identifier = rows[0].usnNumber ?? session.identifier;
  } else {
    const rows = await db
      .select({
        staffName: staff.staffName,
        staffNumber: staff.staffNumber,
      })
      .from(staff)
      .where(eq(staff.staffId, session.userId))
      .limit(1);
    if (!rows[0]) {
      return NextResponse.json({ success: false, message: "User not found" });
    }
    name = rows[0].staffName;
    identifier = rows[0].staffNumber;
  }

  const rpId = req.nextUrl.hostname;

  return NextResponse.json({
    success: true,
    options: {
      challenge,
      rp: { name: "Qubo Labs", id: rpId },
      user: {
        id: Buffer.from(String(session.userId)).toString("base64"),
        name: identifier,
        displayName: name,
      },
      pubKeyCredParams: [
        { type: "public-key", alg: -7 },
        { type: "public-key", alg: -257 },
      ],
      authenticatorSelection: {
        authenticatorAttachment: "platform",
        userVerification: "required",
      },
      timeout: 60000,
      attestation: "none",
    },
  });
}
