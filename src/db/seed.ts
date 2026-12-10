import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { sql } from "drizzle-orm";
import { getDb } from "./index";
import {
  schools,
  classes,
  seminarHalls,
  seminarSeats,
  subjects,
  staff,
  students,
  studentSubjects,
} from "./schema";

interface RawSeedData {
  classes: Array<{
    class_id: number;
    class_name: string;
    section: string | null;
    semester: string | null;
  }>;
  seminar_halls: Array<{
    hall_id: number;
    hall_name: string;
    room_number: string;
    capacity: number;
  }>;
  seminar_seats: Array<{
    seat_id: number;
    hall_id: number;
    seat_number: string;
    row_number: number;
    seat_position: number;
    qr_code: string;
  }>;
  subjects: Array<{
    subject_id: number;
    subject_code: string;
    subject_name: string;
    subject_type: "theory" | "lab" | "project" | "activity";
  }>;
  staff: Array<{
    staff_id: number;
    staff_number: string;
    staff_name: string;
    password: string;
    department: string | null;
  }>;
  students: Array<{
    student_id: number;
    usn_number: string | null;
    student_name: string;
    password: string;
    class_id: number | null;
  }>;
  student_subjects: Array<{
    mapping_id: number;
    student_id: number;
    subject_id: number;
  }>;
}

async function main() {
  const db = getDb();
  const seedPath = path.join(process.cwd(), "src", "db", "seed-data.json");
  const raw = JSON.parse(fs.readFileSync(seedPath, "utf8")) as RawSeedData;

  console.log("Seeding Qubo Labs demo school & data...");

  const DEMO_SCHOOL_ID = 1;
  await db
    .insert(schools)
    .values({
      schoolId: DEMO_SCHOOL_ID,
      schoolName: "Qubo Labs Demo Institute",
      schoolCode: "QUBO-DEMO",
    })
    .onConflictDoNothing();

  if (raw.classes?.length) {
    await db
      .insert(classes)
      .values(
        raw.classes.map((c) => ({
          classId: c.class_id,
          schoolId: DEMO_SCHOOL_ID,
          className: c.class_name,
          section: c.section,
          semester: c.semester,
        }))
      )
      .onConflictDoNothing();
  }

  if (raw.seminar_halls?.length) {
    await db
      .insert(seminarHalls)
      .values(
        raw.seminar_halls.map((h) => ({
          hallId: h.hall_id,
          schoolId: DEMO_SCHOOL_ID,
          hallName: h.hall_name,
          roomNumber: h.room_number,
          capacity: h.capacity,
          rowsCount: 8,
          colsCount: 13,
        }))
      )
      .onConflictDoNothing();
  }

  if (raw.subjects?.length) {
    await db
      .insert(subjects)
      .values(
        raw.subjects.map((s) => ({
          subjectId: s.subject_id,
          schoolId: DEMO_SCHOOL_ID,
          subjectCode: s.subject_code,
          subjectName: s.subject_name,
          subjectType: s.subject_type,
        }))
      )
      .onConflictDoNothing();
  }

  if (raw.seminar_seats?.length) {
    for (let i = 0; i < raw.seminar_seats.length; i += 100) {
      const batch = raw.seminar_seats.slice(i, i + 100);
      await db
        .insert(seminarSeats)
        .values(
          batch.map((s) => ({
            seatId: s.seat_id,
            hallId: s.hall_id,
            seatNumber: s.seat_number,
            rowNumber: s.row_number,
            seatPosition: s.seat_position,
            qrCode: s.qr_code,
            isActive: true,
          }))
        )
        .onConflictDoNothing();
    }
  }

  if (raw.staff?.length) {
    await db
      .insert(staff)
      .values(
        raw.staff.map((st) => ({
          staffId: st.staff_id,
          schoolId: DEMO_SCHOOL_ID,
          staffNumber: st.staff_number,
          staffName: st.staff_name,
          password: st.password,
          department: st.department,
        }))
      )
      .onConflictDoNothing();
  }

  if (raw.students?.length) {
    for (let i = 0; i < raw.students.length; i += 100) {
      const batch = raw.students.slice(i, i + 100);
      await db
        .insert(students)
        .values(
          batch.map((st) => ({
            studentId: st.student_id,
            schoolId: DEMO_SCHOOL_ID,
            usnNumber: st.usn_number,
            studentName: st.student_name,
            password: st.password,
            classId: st.class_id,
          }))
        )
        .onConflictDoNothing();
    }
  }

  if (raw.student_subjects?.length) {
    for (let i = 0; i < raw.student_subjects.length; i += 250) {
      const batch = raw.student_subjects.slice(i, i + 250);
      await db
        .insert(studentSubjects)
        .values(
          batch.map((m) => ({
            mappingId: m.mapping_id,
            studentId: m.student_id,
            subjectId: m.subject_id,
          }))
        )
        .onConflictDoNothing();
    }
  }

  // Sync PostgreSQL serial sequences
  const seqTables: Array<[string, string]> = [
    ["schools", "school_id"],
    ["classes", "class_id"],
    ["seminar_halls", "hall_id"],
    ["seminar_seats", "seat_id"],
    ["subjects", "subject_id"],
    ["staff", "staff_id"],
    ["students", "student_id"],
    ["student_subjects", "mapping_id"],
  ];

  for (const [tbl, col] of seqTables) {
    await db.execute(
      sql.raw(
        `SELECT setval(pg_get_serial_sequence('${tbl}', '${col}'), COALESCE((SELECT MAX(${col}) FROM ${tbl}), 1))`
      )
    );
  }

  console.log("Seed completed successfully.");
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
