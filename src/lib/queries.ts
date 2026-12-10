import { and, asc, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  attendanceRecords,
  attendanceSessions,
  classes,
  schools,
  seminarHalls,
  seminarSeats,
  staff,
  students,
  subjects,
} from "@/db/schema";

export function generateVerificationCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export async function getAllSchools() {
  const db = getDb();
  return db.select().from(schools).orderBy(asc(schools.schoolName));
}

export async function getSchoolById(schoolId: number) {
  const db = getDb();
  const rows = await db
    .select()
    .from(schools)
    .where(eq(schools.schoolId, schoolId))
    .limit(1);
  return rows[0] ?? null;
}

export async function getActiveSession(classId: number) {
  const db = getDb();
  const rows = await db
    .select()
    .from(attendanceSessions)
    .where(
      and(
        eq(attendanceSessions.classId, classId),
        eq(attendanceSessions.status, "active")
      )
    )
    .orderBy(desc(attendanceSessions.startTime))
    .limit(1);
  return rows[0] ?? null;
}

export async function getSeatByQRCode(qrCode: string) {
  const db = getDb();
  const rows = await db
    .select()
    .from(seminarSeats)
    .where(
      and(eq(seminarSeats.qrCode, qrCode), eq(seminarSeats.isActive, true))
    )
    .limit(1);
  return rows[0] ?? null;
}

export async function hasMarkedAttendance(
  sessionId: number,
  studentId: number
): Promise<boolean> {
  const db = getDb();
  const rows = await db
    .select({ recordId: attendanceRecords.recordId })
    .from(attendanceRecords)
    .where(
      and(
        eq(attendanceRecords.sessionId, sessionId),
        eq(attendanceRecords.studentId, studentId)
      )
    )
    .limit(1);
  return rows.length > 0;
}

export async function getStudentAttendanceRecord(
  sessionId: number,
  studentId: number
) {
  const db = getDb();
  const rows = await db
    .select()
    .from(attendanceRecords)
    .where(
      and(
        eq(attendanceRecords.sessionId, sessionId),
        eq(attendanceRecords.studentId, studentId)
      )
    )
    .limit(1);
  return rows[0] ?? null;
}

export async function getSessionDetails(sessionId: number) {
  const db = getDb();
  const rows = await db
    .select({
      sessionId: attendanceSessions.sessionId,
      schoolId: attendanceSessions.schoolId,
      staffId: attendanceSessions.staffId,
      classId: attendanceSessions.classId,
      hallId: attendanceSessions.hallId,
      subjectId: attendanceSessions.subjectId,
      sessionName: attendanceSessions.sessionName,
      comments: attendanceSessions.comments,
      startTime: attendanceSessions.startTime,
      endTime: attendanceSessions.endTime,
      status: attendanceSessions.status,
      staffName: staff.staffName,
      className: classes.className,
      section: classes.section,
      semester: classes.semester,
      hallName: seminarHalls.hallName,
      roomNumber: seminarHalls.roomNumber,
      subjectName: subjects.subjectName,
      subjectCode: subjects.subjectCode,
    })
    .from(attendanceSessions)
    .innerJoin(staff, eq(attendanceSessions.staffId, staff.staffId))
    .innerJoin(classes, eq(attendanceSessions.classId, classes.classId))
    .leftJoin(seminarHalls, eq(attendanceSessions.hallId, seminarHalls.hallId))
    .leftJoin(subjects, eq(attendanceSessions.subjectId, subjects.subjectId))
    .where(eq(attendanceSessions.sessionId, sessionId))
    .limit(1);

  return rows[0] ?? null;
}

export async function getSeminarHalls(schoolId?: number) {
  const db = getDb();
  if (schoolId !== undefined) {
    return db
      .select()
      .from(seminarHalls)
      .where(eq(seminarHalls.schoolId, schoolId))
      .orderBy(asc(seminarHalls.hallName));
  }
  return db.select().from(seminarHalls).orderBy(asc(seminarHalls.hallName));
}

export async function getSeatsForHall(hallId: number, activeOnly = false) {
  const db = getDb();
  if (activeOnly) {
    return db
      .select()
      .from(seminarSeats)
      .where(
        and(eq(seminarSeats.hallId, hallId), eq(seminarSeats.isActive, true))
      )
      .orderBy(asc(seminarSeats.rowNumber), asc(seminarSeats.seatPosition));
  }
  return db
    .select()
    .from(seminarSeats)
    .where(eq(seminarSeats.hallId, hallId))
    .orderBy(asc(seminarSeats.rowNumber), asc(seminarSeats.seatPosition));
}

export async function getAllSubjects(schoolId?: number) {
  const db = getDb();
  if (schoolId !== undefined) {
    return db
      .select()
      .from(subjects)
      .where(eq(subjects.schoolId, schoolId))
      .orderBy(asc(subjects.subjectType), asc(subjects.subjectName));
  }
  return db
    .select()
    .from(subjects)
    .orderBy(asc(subjects.subjectType), asc(subjects.subjectName));
}

export async function getAllClasses(schoolId?: number) {
  const db = getDb();
  if (schoolId !== undefined) {
    return db
      .select()
      .from(classes)
      .where(eq(classes.schoolId, schoolId))
      .orderBy(asc(classes.className), asc(classes.section));
  }
  return db
    .select()
    .from(classes)
    .orderBy(asc(classes.className), asc(classes.section));
}

export async function getSubjectDetails(subjectId: number) {
  const db = getDb();
  const rows = await db
    .select()
    .from(subjects)
    .where(eq(subjects.subjectId, subjectId))
    .limit(1);
  return rows[0] ?? null;
}

export interface SubjectAttendanceSummary {
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  totalSessions: number;
  attendedSessions: number;
  attendancePercentage: number;
}

export async function getStudentAttendanceSummary(
  studentId: number
): Promise<SubjectAttendanceSummary[]> {
  const db = getDb();
  const result = await db.execute(sql`
    SELECT
      sub.subject_id AS "subjectId",
      sub.subject_name AS "subjectName",
      sub.subject_code AS "subjectCode",
      COUNT(DISTINCT ats.session_id)::int AS "totalSessions",
      COUNT(DISTINCT CASE WHEN ar.status = 'verified' THEN ar.record_id END)::int AS "attendedSessions",
      COALESCE(
        ROUND(
          COUNT(DISTINCT CASE WHEN ar.status = 'verified' THEN ar.record_id END) * 100.0 /
          NULLIF(COUNT(DISTINCT ats.session_id), 0),
          2
        ),
        0
      )::float AS "attendancePercentage"
    FROM students st
    JOIN student_subjects ss ON st.student_id = ss.student_id
    JOIN subjects sub ON ss.subject_id = sub.subject_id
    LEFT JOIN attendance_sessions ats
      ON ats.class_id = st.class_id
      AND ats.subject_id = sub.subject_id
      AND ats.status = 'ended'
    LEFT JOIN attendance_records ar
      ON ar.session_id = ats.session_id
      AND ar.student_id = st.student_id
    WHERE st.student_id = ${studentId}
    GROUP BY sub.subject_id, sub.subject_name, sub.subject_code
    ORDER BY sub.subject_name
  `);

  return result.rows as unknown as SubjectAttendanceSummary[];
}

export async function getAttendanceReport(sessionId: number) {
  const db = getDb();
  const result = await db.execute(sql`
    SELECT
      ar.record_id AS "recordId",
      ar.session_id AS "sessionId",
      ar.student_id AS "studentId",
      ar.seat_id AS "seatId",
      ar.verification_code AS "verificationCode",
      ar.scanned_at AS "scannedAt",
      ar.verified_at AS "verifiedAt",
      ar.verified_by_student_id AS "verifiedByStudentId",
      ar.no_neighbours AS "noNeighbours",
      ar.status AS "status",
      s.seat_number AS "seatNumber",
      st.student_name AS "studentName",
      st.usn_number AS "usnNumber",
      verifier.student_name AS "verifierName",
      verifier.usn_number AS "verifierUsn"
    FROM attendance_records ar
    JOIN seminar_seats s ON ar.seat_id = s.seat_id
    JOIN students st ON ar.student_id = st.student_id
    LEFT JOIN students verifier ON ar.verified_by_student_id = verifier.student_id
    WHERE ar.session_id = ${sessionId}
    ORDER BY st.usn_number ASC, ar.scanned_at ASC
  `);

  return result.rows as Array<{
    recordId: number;
    sessionId: number;
    studentId: number;
    seatId: number;
    verificationCode: string;
    scannedAt: string;
    verifiedAt: string | null;
    verifiedByStudentId: number | null;
    noNeighbours: boolean;
    status: "scanned" | "verified";
    seatNumber: string;
    studentName: string;
    usnNumber: string | null;
    verifierName: string | null;
    verifierUsn: string | null;
  }>;
}
