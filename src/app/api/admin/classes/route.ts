import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { classes } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = (await req.json()) as {
      className?: string;
      section?: string;
      semester?: string;
    };

    const className = (body.className || "").trim();
    const section = (body.section || "").trim();
    const semester = (body.semester || "").trim();

    if (!className) {
      return NextResponse.json(
        { success: false, message: "Class name is required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const [created] = await db
      .insert(classes)
      .values({
        schoolId: admin.schoolId,
        className,
        section: section || null,
        semester: semester || null,
      })
      .returning();

    return NextResponse.json({ success: true, item: created });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("admin classes POST error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to create class" },
      { status: 500 }
    );
  }
}
