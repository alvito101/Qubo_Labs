import Link from "next/link";
import { redirect } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { students } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { getAttendanceReport, getSessionDetails } from "@/lib/queries";
import PrintButton from "./PrintButton";

export default async function AttendanceReportPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.userType !== "staff") redirect("/student");

  const { sessionId: rawId } = await params;
  const sessionId = Number(rawId);
  const session = await getSessionDetails(sessionId);

  if (!session || session.staffId !== user.userId) {
    redirect("/staff");
  }

  const db = getDb();
  const [records, allStudents] = await Promise.all([
    getAttendanceReport(sessionId),
    db
      .select({
        studentId: students.studentId,
        usnNumber: students.usnNumber,
        studentName: students.studentName,
      })
      .from(students)
      .where(eq(students.classId, session.classId))
      .orderBy(asc(students.usnNumber)),
  ]);

  const presentIds = new Set(records.map((r) => r.studentId));
  const absentees = allStudents.filter((st) => !presentIds.has(st.studentId));
  const verifiedCount = records.filter((r) => r.status === "verified").length;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
        color: "#0f172a",
        padding: "28px 20px",
      }}
    >
      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <Link
            href="/staff"
            style={{
              color: "#3b82f6",
              fontSize: 13,
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            ← Back to Staff Dashboard
          </Link>
          <PrintButton />
        </div>

        <div
          style={{
            background: "#fff",
            borderRadius: 16,
            padding: 32,
            border: "1px solid #e2e8f0",
          }}
        >
          <div
            style={{
              borderBottom: "2px solid #0f172a",
              paddingBottom: 16,
              marginBottom: 20,
            }}
          >
            <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
              Qubo Labs — Attendance Report
            </h1>
            <p style={{ color: "#475569", fontSize: 14 }}>
              {session.subjectName || session.sessionName} •{" "}
              {session.className} {session.section} •{" "}
              {session.hallName || "Seminar Hall"} (Room{" "}
              {session.roomNumber || "-"})
            </p>
            <p style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>
              Staff: {session.staffName} • Started:{" "}
              {new Date(session.startTime).toLocaleString()}
              {session.endTime
                ? ` • Ended: ${new Date(session.endTime).toLocaleString()}`
                : ""}
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <div style={{ padding: 12, background: "#f8fafc", borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: "#64748b" }}>Total Class</div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>
                {allStudents.length}
              </div>
            </div>
            <div style={{ padding: 12, background: "#f0fdf4", borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: "#15803d" }}>Verified</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#15803d" }}>
                {verifiedCount}
              </div>
            </div>
            <div style={{ padding: 12, background: "#eff6ff", borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: "#1d4ed8" }}>Total Marked</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#1d4ed8" }}>
                {records.length}
              </div>
            </div>
            <div style={{ padding: 12, background: "#fef2f2", borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: "#b91c1c" }}>Absent</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#b91c1c" }}>
                {absentees.length}
              </div>
            </div>
          </div>

          <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>
            Present Students ({records.length})
          </h2>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 13,
              marginBottom: 28,
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: "2px solid #cbd5e1",
                  textAlign: "left",
                  color: "#475569",
                }}
              >
                <th style={{ padding: "8px 6px" }}>#</th>
                <th style={{ padding: "8px 6px" }}>USN</th>
                <th style={{ padding: "8px 6px" }}>Student Name</th>
                <th style={{ padding: "8px 6px" }}>Seat</th>
                <th style={{ padding: "8px 6px" }}>Status</th>
                <th style={{ padding: "8px 6px" }}>Verified By</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, idx) => (
                <tr key={r.recordId} style={{ borderBottom: "1px solid #e2e8f0" }}>
                  <td style={{ padding: "7px 6px" }}>{idx + 1}</td>
                  <td style={{ padding: "7px 6px", fontWeight: 600 }}>
                    {r.usnNumber || "-"}
                  </td>
                  <td style={{ padding: "7px 6px" }}>{r.studentName}</td>
                  <td style={{ padding: "7px 6px" }}>{r.seatNumber}</td>
                  <td style={{ padding: "7px 6px", textTransform: "capitalize" }}>
                    {r.status}
                  </td>
                  <td style={{ padding: "7px 6px", color: "#64748b" }}>
                    {r.verifierName
                      ? `${r.verifierName} (${r.verifierUsn})`
                      : r.status === "verified"
                        ? "Staff Approved"
                        : "Pending"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>
            Absentees ({absentees.length})
          </h2>
          {absentees.length === 0 ? (
            <p style={{ color: "#16a34a", fontSize: 14 }}>
              100% attendance — no absentees!
            </p>
          ) : (
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: 13,
              }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: "2px solid #cbd5e1",
                    textAlign: "left",
                    color: "#475569",
                  }}
                >
                  <th style={{ padding: "8px 6px" }}>#</th>
                  <th style={{ padding: "8px 6px" }}>USN</th>
                  <th style={{ padding: "8px 6px" }}>Student Name</th>
                </tr>
              </thead>
              <tbody>
                {absentees.map((st, idx) => (
                  <tr
                    key={st.studentId}
                    style={{ borderBottom: "1px solid #e2e8f0" }}
                  >
                    <td style={{ padding: "7px 6px" }}>{idx + 1}</td>
                    <td style={{ padding: "7px 6px", fontWeight: 600 }}>
                      {st.usnNumber || "-"}
                    </td>
                    <td style={{ padding: "7px 6px" }}>{st.studentName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
