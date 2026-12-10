import {
  pgTable,
  pgEnum,
  serial,
  varchar,
  integer,
  text,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

export const subjectTypeEnum = pgEnum("subject_type", [
  "theory",
  "lab",
  "project",
  "activity",
]);

export const sessionStatusEnum = pgEnum("session_status", ["active", "ended"]);

export const attendanceStatusEnum = pgEnum("attendance_status", [
  "scanned",
  "verified",
]);

export const schools = pgTable("schools", {
  schoolId: serial("school_id").primaryKey(),
  schoolName: varchar("school_name", { length: 120 }).notNull(),
  schoolCode: varchar("school_code", { length: 24 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const admins = pgTable("admins", {
  adminId: serial("admin_id").primaryKey(),
  schoolId: integer("school_id")
    .notNull()
    .references(() => schools.schoolId, { onDelete: "cascade" }),
  adminName: varchar("admin_name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  googleId: varchar("google_id", { length: 255 }).unique(),
  avatarUrl: text("avatar_url"),
  sessionToken: varchar("session_token", { length: 255 }),
  lastLogin: timestamp("last_login"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const classes = pgTable("classes", {
  classId: serial("class_id").primaryKey(),
  schoolId: integer("school_id")
    .notNull()
    .references(() => schools.schoolId, { onDelete: "cascade" }),
  className: varchar("class_name", { length: 50 }).notNull(),
  section: varchar("section", { length: 10 }),
  semester: varchar("semester", { length: 20 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const seminarHalls = pgTable("seminar_halls", {
  hallId: serial("hall_id").primaryKey(),
  schoolId: integer("school_id")
    .notNull()
    .references(() => schools.schoolId, { onDelete: "cascade" }),
  hallName: varchar("hall_name", { length: 50 }).notNull(),
  roomNumber: varchar("room_number", { length: 10 }).notNull(),
  capacity: integer("capacity").notNull(),
  rowsCount: integer("rows_count").default(8).notNull(),
  colsCount: integer("cols_count").default(13).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const seminarSeats = pgTable("seminar_seats", {
  seatId: serial("seat_id").primaryKey(),
  hallId: integer("hall_id")
    .notNull()
    .references(() => seminarHalls.hallId, { onDelete: "cascade" }),
  seatNumber: varchar("seat_number", { length: 20 }).notNull(),
  rowNumber: integer("row_number").notNull(),
  seatPosition: integer("seat_position").notNull(),
  qrCode: varchar("qr_code", { length: 100 }).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
});

export const subjects = pgTable("subjects", {
  subjectId: serial("subject_id").primaryKey(),
  schoolId: integer("school_id")
    .notNull()
    .references(() => schools.schoolId, { onDelete: "cascade" }),
  subjectCode: varchar("subject_code", { length: 20 }).notNull(),
  subjectName: varchar("subject_name", { length: 100 }).notNull(),
  subjectType: subjectTypeEnum("subject_type").default("theory").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const staff = pgTable("staff", {
  staffId: serial("staff_id").primaryKey(),
  schoolId: integer("school_id")
    .notNull()
    .references(() => schools.schoolId, { onDelete: "cascade" }),
  staffNumber: varchar("staff_number", { length: 20 }).notNull(),
  staffName: varchar("staff_name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).unique(),
  googleId: varchar("google_id", { length: 255 }).unique(),
  avatarUrl: text("avatar_url"),
  password: varchar("password", { length: 255 }).default("").notNull(),
  department: varchar("department", { length: 100 }),
  sessionToken: varchar("session_token", { length: 255 }),
  webauthnCredentialId: varchar("webauthn_credential_id", { length: 512 }),
  webauthnPublicKey: text("webauthn_public_key"),
  fingerprintEnabled: boolean("fingerprint_enabled").default(false).notNull(),
  lastLogin: timestamp("last_login"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const students = pgTable("students", {
  studentId: serial("student_id").primaryKey(),
  schoolId: integer("school_id")
    .notNull()
    .references(() => schools.schoolId, { onDelete: "cascade" }),
  usnNumber: varchar("usn_number", { length: 20 }),
  studentName: varchar("student_name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).unique(),
  googleId: varchar("google_id", { length: 255 }).unique(),
  avatarUrl: text("avatar_url"),
  password: varchar("password", { length: 255 }).default("").notNull(),
  classId: integer("class_id").references(() => classes.classId),
  sessionToken: varchar("session_token", { length: 255 }),
  webauthnCredentialId: varchar("webauthn_credential_id", { length: 512 }),
  webauthnPublicKey: text("webauthn_public_key"),
  fingerprintEnabled: boolean("fingerprint_enabled").default(false).notNull(),
  lastLogin: timestamp("last_login"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const studentSubjects = pgTable("student_subjects", {
  mappingId: serial("mapping_id").primaryKey(),
  studentId: integer("student_id")
    .notNull()
    .references(() => students.studentId, { onDelete: "cascade" }),
  subjectId: integer("subject_id")
    .notNull()
    .references(() => subjects.subjectId, { onDelete: "cascade" }),
  enrollmentDate: timestamp("enrollment_date").defaultNow().notNull(),
});

export const attendanceSessions = pgTable("attendance_sessions", {
  sessionId: serial("session_id").primaryKey(),
  schoolId: integer("school_id")
    .notNull()
    .references(() => schools.schoolId, { onDelete: "cascade" }),
  staffId: integer("staff_id")
    .notNull()
    .references(() => staff.staffId),
  classId: integer("class_id")
    .notNull()
    .references(() => classes.classId),
  hallId: integer("hall_id")
    .notNull()
    .references(() => seminarHalls.hallId),
  subjectId: integer("subject_id").references(() => subjects.subjectId),
  sessionName: varchar("session_name", { length: 100 }).notNull(),
  comments: text("comments"),
  startTime: timestamp("start_time").defaultNow().notNull(),
  endTime: timestamp("end_time"),
  status: sessionStatusEnum("status").default("active").notNull(),
});

export const attendanceRecords = pgTable("attendance_records", {
  recordId: serial("record_id").primaryKey(),
  sessionId: integer("session_id")
    .notNull()
    .references(() => attendanceSessions.sessionId, { onDelete: "cascade" }),
  studentId: integer("student_id")
    .notNull()
    .references(() => students.studentId, { onDelete: "cascade" }),
  seatId: integer("seat_id")
    .notNull()
    .references(() => seminarSeats.seatId),
  verificationCode: varchar("verification_code", { length: 4 }).notNull(),
  scannedAt: timestamp("scanned_at").defaultNow().notNull(),
  verifiedAt: timestamp("verified_at"),
  verifiedByStudentId: integer("verified_by_student_id").references(
    () => students.studentId
  ),
  noNeighbours: boolean("no_neighbours").default(false).notNull(),
  status: attendanceStatusEnum("status").default("scanned").notNull(),
});
