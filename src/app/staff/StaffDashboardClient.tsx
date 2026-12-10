"use client";

import { useState } from "react";
import Link from "next/link";
import type { SessionUser } from "@/lib/auth";

interface ClassOption {
  classId: number;
  className: string;
  section: string | null;
  semester: string | null;
}

interface HallOption {
  hallId: number;
  hallName: string;
  roomNumber: string;
  capacity: number;
}

interface SubjectOption {
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  subjectType: string;
}

interface SessionItem {
  sessionId: number;
  sessionName: string;
  status: string;
  startTime: string;
  endTime?: string | null;
  className: string;
  section: string | null;
  hallName: string | null;
  subjectCode: string | null;
}

export default function StaffDashboardClient({
  user,
  classes,
  halls,
  subjects,
  activeSession,
  pastSessions,
}: {
  user: SessionUser;
  classes: ClassOption[];
  halls: HallOption[];
  subjects: SubjectOption[];
  activeSession: SessionItem | null;
  pastSessions: SessionItem[];
}) {
  const [classId, setClassId] = useState<number>(classes[0]?.classId ?? 1);
  const [hallId, setHallId] = useState<number>(halls[0]?.hallId ?? 1);
  const [subjectId, setSubjectId] = useState<number>(
    subjects[0]?.subjectId ?? 1
  );
  const [comments, setComments] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleStartSession(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/staff/start-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classId, hallId, subjectId, comments }),
      });
      const data = await res.json();
      if (data.success && data.sessionId) {
        window.location.href = `/staff/live-view/${data.sessionId}`;
      } else {
        setError(data.message || "Could not start session.");
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4 }}>
          Staff Dashboard
        </h1>
        <p style={{ color: "#64748b", fontSize: 14 }}>
          {user.name} ({user.identifier})
          {user.department ? ` • ${user.department}` : ""}
        </p>
      </div>

      {activeSession && (
        <section
          style={{
            background: "linear-gradient(135deg, #059669, #0d9488)",
            color: "#fff",
            borderRadius: 16,
            padding: 24,
            marginBottom: 28,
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
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              ACTIVE SESSION
            </span>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>
              {activeSession.sessionName}
            </h2>
            <p style={{ fontSize: 14, opacity: 0.9 }}>
              {activeSession.className} {activeSession.section} •{" "}
              {activeSession.hallName}
            </p>
          </div>
          <Link
            href={`/staff/live-view/${activeSession.sessionId}`}
            style={{
              background: "#fff",
              color: "#047857",
              padding: "12px 22px",
              borderRadius: 10,
              fontWeight: 700,
              textDecoration: "none",
              fontSize: 15,
            }}
          >
            Open Live Monitor →
          </Link>
        </section>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 24,
        }}
      >
        {/* Start New Session Form */}
        <section
          style={{
            background: "#fff",
            borderRadius: 16,
            padding: 24,
            border: "1px solid #e2e8f0",
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>
            Start Attendance Session
          </h2>

          <form onSubmit={handleStartSession}>
            <label
              style={{
                display: "block",
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 6,
              }}
            >
              Class &amp; Section
            </label>
            <select
              value={classId}
              onChange={(e) => setClassId(Number(e.target.value))}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                marginBottom: 14,
                fontSize: 14,
              }}
            >
              {classes.map((c) => (
                <option key={c.classId} value={c.classId}>
                  {c.className} {c.section || ""} ({c.semester || ""})
                </option>
              ))}
            </select>

            <label
              style={{
                display: "block",
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 6,
              }}
            >
              Seminar Hall
            </label>
            <select
              value={hallId}
              onChange={(e) => setHallId(Number(e.target.value))}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                marginBottom: 14,
                fontSize: 14,
              }}
            >
              {halls.map((h) => (
                <option key={h.hallId} value={h.hallId}>
                  {h.hallName} (Room {h.roomNumber} • Cap {h.capacity})
                </option>
              ))}
            </select>

            <label
              style={{
                display: "block",
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 6,
              }}
            >
              Subject
            </label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(Number(e.target.value))}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                marginBottom: 14,
                fontSize: 14,
              }}
            >
              {subjects.map((s) => (
                <option key={s.subjectId} value={s.subjectId}>
                  {s.subjectCode} — {s.subjectName}
                </option>
              ))}
            </select>

            <label
              style={{
                display: "block",
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 6,
              }}
            >
              Session Notes (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Topic covered or remarks..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                marginBottom: 16,
                fontSize: 14,
              }}
            />

            {error && (
              <p style={{ color: "#dc2626", fontSize: 13, marginBottom: 12 }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "12px 16px",
                borderRadius: 10,
                border: "none",
                background: "linear-gradient(135deg, #3b82f6, #6366f1)",
                color: "#fff",
                fontWeight: 600,
                fontSize: 15,
                cursor: "pointer",
              }}
            >
              {loading ? "Starting..." : "Start Session"}
            </button>
          </form>
        </section>

        {/* Past Sessions */}
        <section
          style={{
            background: "#fff",
            borderRadius: 16,
            padding: 24,
            border: "1px solid #e2e8f0",
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>
            Recent Ended Sessions
          </h2>

          {pastSessions.length === 0 ? (
            <p style={{ color: "#64748b", fontSize: 14 }}>
              No ended sessions yet.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {pastSessions.map((s) => (
                <div
                  key={s.sessionId}
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    border: "1px solid #e2e8f0",
                    background: "#f8fafc",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                      {s.sessionName}
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>
                      {s.className} {s.section} • {s.hallName} •{" "}
                      {new Date(s.startTime).toLocaleDateString()}
                    </div>
                  </div>
                  <Link
                    href={`/staff/report/${s.sessionId}`}
                    style={{
                      padding: "7px 12px",
                      borderRadius: 8,
                      background: "#eff6ff",
                      color: "#1d4ed8",
                      fontWeight: 600,
                      fontSize: 12,
                      textDecoration: "none",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Report →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
