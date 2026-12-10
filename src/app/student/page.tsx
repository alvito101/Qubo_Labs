import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { classes } from "@/db/schema";
import { getSession } from "@/lib/auth";
import {
  getActiveSession,
  getSessionDetails,
  getStudentAttendanceRecord,
  getStudentAttendanceSummary,
} from "@/lib/queries";
import PortalNav from "@/components/PortalNav";

export default async function StudentDashboardPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.userType !== "student") redirect("/staff");

  const db = getDb();
  const classRow = user.classId
    ? (
        await db
          .select()
          .from(classes)
          .where(eq(classes.classId, user.classId))
          .limit(1)
      )[0]
    : null;

  const activeSession = user.classId
    ? await getActiveSession(user.classId)
    : null;
  const activeDetails = activeSession
    ? await getSessionDetails(activeSession.sessionId)
    : null;
  const myRecord = activeSession
    ? await getStudentAttendanceRecord(activeSession.sessionId, user.userId)
    : null;

  const summaries = await getStudentAttendanceSummary(user.userId);
  const totalSessions = summaries.reduce((acc, s) => acc + s.totalSessions, 0);
  const totalAttended = summaries.reduce(
    (acc, s) => acc + s.attendedSessions,
    0
  );
  const overallPct =
    totalSessions > 0 ? Math.round((totalAttended / totalSessions) * 100) : 0;

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", color: "#0f172a" }}>
      <PortalNav user={user} />

      <main style={{ maxWidth: 1120, margin: "0 auto", padding: "28px 20px" }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4 }}>
            Welcome, {user.name}
          </h1>
          <p style={{ color: "#64748b", fontSize: 14 }}>
            USN: <strong>{user.identifier}</strong>
            {classRow && (
              <>
                {" "}
                • Class:{" "}
                <strong>
                  {classRow.className} {classRow.section} ({classRow.semester})
                </strong>
              </>
            )}
          </p>
        </div>

        {/* Active Session Banner */}
        <section
          style={{
            background: activeDetails
              ? "linear-gradient(135deg, #2563eb, #4f46e5)"
              : "#ffffff",
            color: activeDetails ? "#ffffff" : "#0f172a",
            borderRadius: 16,
            padding: 24,
            marginBottom: 28,
            border: activeDetails ? "none" : "1px solid #e2e8f0",
            boxShadow: activeDetails
              ? "0 12px 30px rgba(37, 99, 235, 0.25)"
              : "none",
          }}
        >
          {activeDetails ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                flexWrap: "wrap",
              }}
            >
              <div>
                <span
                  style={{
                    display: "inline-block",
                    padding: "4px 10px",
                    borderRadius: 999,
                    background: "rgba(255,255,255,0.2)",
                    fontSize: 12,
                    fontWeight: 600,
                    marginBottom: 8,
                  }}
                >
                  LIVE ATTENDANCE SESSION
                </span>
                <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
                  {activeDetails.subjectName || activeDetails.sessionName}
                </h2>
                <p style={{ fontSize: 14, opacity: 0.9 }}>
                  {activeDetails.staffName} •{" "}
                  {activeDetails.hallName || "Seminar Hall"} (Room{" "}
                  {activeDetails.roomNumber || "-"})
                </p>
              </div>

              <div>
                {!myRecord ? (
                  <Link
                    href="/student/scan-qr"
                    style={{
                      display: "inline-block",
                      background: "#ffffff",
                      color: "#1d4ed8",
                      padding: "12px 22px",
                      borderRadius: 10,
                      fontWeight: 700,
                      textDecoration: "none",
                      fontSize: 15,
                    }}
                  >
                    Scan Seat QR Code →
                  </Link>
                ) : myRecord.status === "scanned" ? (
                  <Link
                    href="/student/verify-code"
                    style={{
                      display: "inline-block",
                      background: "#fef3c7",
                      color: "#92400e",
                      padding: "12px 22px",
                      borderRadius: 10,
                      fontWeight: 700,
                      textDecoration: "none",
                      fontSize: 15,
                    }}
                  >
                    Pending Verification (Code: {myRecord.verificationCode}) →
                  </Link>
                ) : (
                  <span
                    style={{
                      display: "inline-block",
                      background: "#d1fae5",
                      color: "#065f46",
                      padding: "12px 20px",
                      borderRadius: 10,
                      fontWeight: 700,
                      fontSize: 14,
                    }}
                  >
                    ✓ Attendance Verified
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
                No Active Session Right Now
              </h2>
              <p style={{ color: "#64748b", fontSize: 14 }}>
                When your instructor starts an attendance session for your class,
                it will appear here.
              </p>
            </div>
          )}
        </section>

        {/* Overall Stats */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 16,
            marginBottom: 28,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 14,
              padding: 20,
              border: "1px solid #e2e8f0",
            }}
          >
            <div style={{ fontSize: 13, color: "#64748b", marginBottom: 6 }}>
              Overall Attendance
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: "#0f172a" }}>
              {overallPct}%
            </div>
          </div>
          <div
            style={{
              background: "#fff",
              borderRadius: 14,
              padding: 20,
              border: "1px solid #e2e8f0",
            }}
          >
            <div style={{ fontSize: 13, color: "#64748b", marginBottom: 6 }}>
              Sessions Attended
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: "#16a34a" }}>
              {totalAttended} / {totalSessions}
            </div>
          </div>
          <div
            style={{
              background: "#fff",
              borderRadius: 14,
              padding: 20,
              border: "1px solid #e2e8f0",
            }}
          >
            <div style={{ fontSize: 13, color: "#64748b", marginBottom: 6 }}>
              Enrolled Subjects
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: "#2563eb" }}>
              {summaries.length}
            </div>
          </div>
        </section>

        {/* Subject-wise Breakdown */}
        <section
          style={{
            background: "#fff",
            borderRadius: 16,
            padding: 24,
            border: "1px solid #e2e8f0",
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>
            Subject-wise Attendance
          </h2>

          {summaries.length === 0 ? (
            <p style={{ color: "#64748b", fontSize: 14 }}>
              No subjects enrolled yet.
            </p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: 16,
              }}
            >
              {summaries.map((sub) => {
                const pct = Number(sub.attendancePercentage || 0);
                const barColor =
                  pct >= 75 ? "#16a34a" : pct >= 60 ? "#d97706" : "#dc2626";
                return (
                  <div
                    key={sub.subjectId}
                    style={{
                      padding: 16,
                      borderRadius: 12,
                      border: "1px solid #e2e8f0",
                      background: "#f8fafc",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        marginBottom: 8,
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>
                          {sub.subjectCode}
                        </div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>
                          {sub.subjectName}
                        </div>
                      </div>
                      <span
                        style={{
                          fontWeight: 700,
                          fontSize: 16,
                          color: barColor,
                        }}
                      >
                        {pct}%
                      </span>
                    </div>
                    <div
                      style={{
                        width: "100%",
                        height: 8,
                        background: "#e2e8f0",
                        borderRadius: 999,
                        overflow: "hidden",
                        marginBottom: 8,
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.min(100, pct)}%`,
                          height: "100%",
                          background: barColor,
                        }}
                      />
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>
                      Attended {sub.attendedSessions} of {sub.totalSessions}{" "}
                      sessions
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
