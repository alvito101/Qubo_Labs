import { NextResponse } from "next/server";
import { requireStudent } from "@/lib/auth";
import { getActiveSession } from "@/lib/queries";

export async function GET() {
  try {
    const user = await requireStudent();
    if (!user.classId) {
      return NextResponse.json({ hasActiveSession: false });
    }
    const activeSession = await getActiveSession(user.classId);
    return NextResponse.json({
      hasActiveSession: Boolean(activeSession),
      sessionId: activeSession?.sessionId ?? null,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_STUDENT") {
      return NextResponse.json({ hasActiveSession: false }, { status: 401 });
    }
    return NextResponse.json({ hasActiveSession: false }, { status: 500 });
  }
}
