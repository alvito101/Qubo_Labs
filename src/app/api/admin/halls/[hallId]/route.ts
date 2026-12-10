import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { seminarHalls, seminarSeats } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ hallId: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { hallId: rawId } = await context.params;
    const hallId = Number(rawId);

    const db = getDb();
    const hallRows = await db
      .select()
      .from(seminarHalls)
      .where(
        and(
          eq(seminarHalls.hallId, hallId),
          eq(seminarHalls.schoolId, admin.schoolId)
        )
      )
      .limit(1);

    if (!hallRows[0]) {
      return NextResponse.json(
        { success: false, message: "Auditorium not found" },
        { status: 404 }
      );
    }

    const body = (await req.json()) as {
      seatId?: number;
      isActive?: boolean;
    };

    if (typeof body.seatId === "number" && typeof body.isActive === "boolean") {
      await db
        .update(seminarSeats)
        .set({ isActive: body.isActive })
        .where(
          and(
            eq(seminarSeats.seatId, body.seatId),
            eq(seminarSeats.hallId, hallId)
          )
        );

      const activeSeats = await db
        .select({ seatId: seminarSeats.seatId })
        .from(seminarSeats)
        .where(
          and(eq(seminarSeats.hallId, hallId), eq(seminarSeats.isActive, true))
        );

      await db
        .update(seminarHalls)
        .set({ capacity: activeSeats.length })
        .where(eq(seminarHalls.hallId, hallId));

      return NextResponse.json({
        success: true,
        capacity: activeSeats.length,
      });
    }

    return NextResponse.json(
      { success: false, message: "Invalid update payload" },
      { status: 400 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("admin hall PATCH error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to update auditorium" },
      { status: 500 }
    );
  }
}
