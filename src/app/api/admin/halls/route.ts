import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { seminarHalls, seminarSeats } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

function rowLabel(rowIndex: number): string {
  // 1 -> A, 2 -> B ... 26 -> Z, 27 -> AA
  let n = rowIndex;
  let label = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    label = String.fromCharCode(65 + rem) + label;
    n = Math.floor((n - 1) / 26);
  }
  return label;
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = (await req.json()) as {
      hallName?: string;
      roomNumber?: string;
      rowsCount?: number;
      colsCount?: number;
    };

    const hallName = (body.hallName || "").trim();
    const roomNumber = (body.roomNumber || "").trim();
    const rowsCount = Math.min(20, Math.max(1, Number(body.rowsCount || 6)));
    const colsCount = Math.min(26, Math.max(1, Number(body.colsCount || 10)));

    if (!hallName || !roomNumber) {
      return NextResponse.json(
        { success: false, message: "Auditorium name and room number are required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const [hall] = await db
      .insert(seminarHalls)
      .values({
        schoolId: admin.schoolId,
        hallName,
        roomNumber,
        capacity: rowsCount * colsCount,
        rowsCount,
        colsCount,
      })
      .returning();

    const seatsToInsert = [];
    for (let r = 1; r <= rowsCount; r++) {
      const prefix = rowLabel(r);
      for (let c = 1; c <= colsCount; c++) {
        const seatNumber = `${prefix}${c}`;
        seatsToInsert.push({
          hallId: hall.hallId,
          seatNumber,
          rowNumber: r,
          seatPosition: c,
          qrCode: `S${admin.schoolId}_H${hall.hallId}_${seatNumber}`,
          isActive: true,
        });
      }
    }

    if (seatsToInsert.length > 0) {
      await db.insert(seminarSeats).values(seatsToInsert);
    }

    return NextResponse.json({ success: true, hall });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("admin halls POST error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to create auditorium" },
      { status: 500 }
    );
  }
}
