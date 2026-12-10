"use client";

import { useState } from "react";
import Link from "next/link";

interface SchoolInfo {
  schoolId: number;
  schoolName: string;
  schoolCode: string;
}

interface ClassItem {
  classId: number;
  className: string;
  section: string | null;
  semester: string | null;
}

interface HallItem {
  hallId: number;
  hallName: string;
  roomNumber: string;
  capacity: number;
  rowsCount: number;
  colsCount: number;
}

interface SubjectItem {
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  subjectType: string;
}

interface TeacherItem {
  staffId: number;
  staffNumber: string;
  staffName: string;
  department: string | null;
  email: string | null;
}

interface StudentItem {
  studentId: number;
  usnNumber: string | null;
  studentName: string;
  email: string | null;
}

export default function AdminDashboardClient({
  school,
  initialClasses,
  initialHalls,
  initialSubjects,
  teachers,
  students,
}: {
  school: SchoolInfo;
  initialClasses: ClassItem[];
  initialHalls: HallItem[];
  initialSubjects: SubjectItem[];
  teachers: TeacherItem[];
  students: StudentItem[];
}) {
  const [classesList, setClassesList] = useState(initialClasses);
  const [hallsList, setHallsList] = useState(initialHalls);
  const [subjectsList, setSubjectsList] = useState(initialSubjects);

  // New Auditorium form
  const [hallName, setHallName] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [rowsCount, setRowsCount] = useState(6);
  const [colsCount, setColsCount] = useState(10);
  const [hallBusy, setHallBusy] = useState(false);

  // New Class form
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [semester, setSemester] = useState("");
  const [classBusy, setClassBusy] = useState(false);

  // New Subject form
  const [subjectCode, setSubjectCode] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [subjectType, setSubjectType] = useState<
    "theory" | "lab" | "project" | "activity"
  >("theory");
  const [subjectBusy, setSubjectBusy] = useState(false);

  const [copied, setCopied] = useState(false);

  async function handleCreateHall(e: React.FormEvent) {
    e.preventDefault();
    setHallBusy(true);
    try {
      const res = await fetch("/api/admin/halls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hallName, roomNumber, rowsCount, colsCount }),
      });
      const data = await res.json();
      if (data.success && data.hall) {
        setHallsList((prev) => [...prev, data.hall]);
        setHallName("");
        setRoomNumber("");
      } else {
        alert(data.message || "Failed to create auditorium");
      }
    } finally {
      setHallBusy(false);
    }
  }

  async function handleCreateClass(e: React.FormEvent) {
    e.preventDefault();
    setClassBusy(true);
    try {
      const res = await fetch("/api/admin/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ className, section, semester }),
      });
      const data = await res.json();
      if (data.success && data.item) {
        setClassesList((prev) => [...prev, data.item]);
        setClassName("");
        setSection("");
        setSemester("");
      } else {
        alert(data.message || "Failed to create class");
      }
    } finally {
      setClassBusy(false);
    }
  }

  async function handleCreateSubject(e: React.FormEvent) {
    e.preventDefault();
    setSubjectBusy(true);
    try {
      const res = await fetch("/api/admin/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectCode, subjectName, subjectType }),
      });
      const data = await res.json();
      if (data.success && data.item) {
        setSubjectsList((prev) => [...prev, data.item]);
        setSubjectCode("");
        setSubjectName("");
      } else {
        alert(data.message || "Failed to create subject");
      }
    } finally {
      setSubjectBusy(false);
    }
  }

  return (
    <div>
      {/* School Banner */}
      <section
        style={{
          background: "linear-gradient(135deg, #1e293b, #0f172a)",
          color: "#fff",
          borderRadius: 18,
          padding: 26,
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
              background: "rgba(59, 130, 246, 0.25)",
              color: "#93c5fd",
              fontSize: 12,
              fontWeight: 700,
              marginBottom: 8,
            }}
          >
            SCHOOL ADMIN PORTAL
          </span>
          <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4 }}>
            {school.schoolName}
          </h1>
          <p style={{ color: "#94a3b8", fontSize: 14 }}>
            Share your School Code with teachers and students so they can join
            and see your auditorium layouts.
          </p>
        </div>

        <div
          style={{
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.18)",
            borderRadius: 12,
            padding: "12px 18px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600 }}>
            SCHOOL JOIN CODE
          </div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: "0.08em",
              margin: "4px 0",
            }}
          >
            {school.schoolCode}
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(school.schoolCode);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            style={{
              background: "#3b82f6",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              padding: "4px 10px",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {copied ? "Copied!" : "Copy Code"}
          </button>
        </div>
      </section>

      {/* Auditoriums Section */}
      <section
        style={{
          background: "#fff",
          borderRadius: 16,
          padding: 24,
          border: "1px solid #e2e8f0",
          marginBottom: 24,
        }}
      >
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>
          Auditoriums &amp; Seminar Halls
        </h2>
        <p style={{ color: "#64748b", fontSize: 14, marginBottom: 18 }}>
          Create halls and customize their seating grids (toggle aisles/seats)
          and print seat QR codes.
        </p>

        <form
          onSubmit={handleCreateHall}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: 10,
            marginBottom: 20,
            padding: 16,
            background: "#f8fafc",
            borderRadius: 12,
          }}
        >
          <input
            type="text"
            required
            placeholder="Hall Name (e.g. Main Auditorium)"
            value={hallName}
            onChange={(e) => setHallName(e.target.value)}
            style={{
              padding: "9px 12px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              fontSize: 14,
            }}
          />
          <input
            type="text"
            required
            placeholder="Room # (e.g. 101)"
            value={roomNumber}
            onChange={(e) => setRoomNumber(e.target.value)}
            style={{
              padding: "9px 12px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              fontSize: 14,
            }}
          />
          <input
            type="number"
            min={1}
            max={20}
            required
            placeholder="Rows"
            title="Number of Rows (1-20)"
            value={rowsCount}
            onChange={(e) => setRowsCount(Number(e.target.value))}
            style={{
              padding: "9px 12px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              fontSize: 14,
            }}
          />
          <input
            type="number"
            min={1}
            max={26}
            required
            placeholder="Seats / Row"
            title="Seats per Row (1-26)"
            value={colsCount}
            onChange={(e) => setColsCount(Number(e.target.value))}
            style={{
              padding: "9px 12px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              fontSize: 14,
            }}
          />
          <button
            type="submit"
            disabled={hallBusy}
            style={{
              padding: "9px 16px",
              borderRadius: 8,
              border: "none",
              background: "#2563eb",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {hallBusy ? "Creating..." : "+ Add Auditorium"}
          </button>
        </form>

        {hallsList.length === 0 ? (
          <p style={{ color: "#64748b", fontSize: 14 }}>
            No auditoriums yet. Add one above!
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: 14,
            }}
          >
            {hallsList.map((h) => (
              <div
                key={h.hallId}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  border: "1px solid #e2e8f0",
                  background: "#fff",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>
                    {h.hallName}
                  </div>
                  <div style={{ fontSize: 12, color: "#64748b" }}>
                    Room {h.roomNumber} • {h.capacity} active seats (
                    {h.rowsCount}×{h.colsCount})
                  </div>
                </div>
                <Link
                  href={`/admin/auditoriums/${h.hallId}`}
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
                  Edit Layout →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Classes & Subjects */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 24,
          marginBottom: 24,
        }}
      >
        <section
          style={{
            background: "#fff",
            borderRadius: 16,
            padding: 24,
            border: "1px solid #e2e8f0",
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14 }}>
            Classes ({classesList.length})
          </h2>
          <form
            onSubmit={handleCreateClass}
            style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}
          >
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                required
                placeholder="Class (e.g. CSE)"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                style={{
                  flex: 2,
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  fontSize: 13,
                }}
              />
              <input
                type="text"
                placeholder="Sec (A)"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                style={{
                  flex: 1,
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  fontSize: 13,
                }}
              />
              <input
                type="text"
                placeholder="Sem (5th)"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                style={{
                  flex: 1,
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  fontSize: 13,
                }}
              />
            </div>
            <button
              type="submit"
              disabled={classBusy}
              style={{
                padding: "9px 14px",
                borderRadius: 8,
                border: "none",
                background: "#0f172a",
                color: "#fff",
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              {classBusy ? "Adding..." : "+ Add Class"}
            </button>
          </form>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {classesList.map((c) => (
              <span
                key={c.classId}
                style={{
                  padding: "6px 12px",
                  borderRadius: 999,
                  background: "#f1f5f9",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                {c.className} {c.section || ""} {c.semester ? `(${c.semester})` : ""}
              </span>
            ))}
          </div>
        </section>

        <section
          style={{
            background: "#fff",
            borderRadius: 16,
            padding: 24,
            border: "1px solid #e2e8f0",
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14 }}>
            Subjects ({subjectsList.length})
          </h2>
          <form
            onSubmit={handleCreateSubject}
            style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}
          >
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                required
                placeholder="Code (CS101)"
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                style={{
                  flex: 1,
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  fontSize: 13,
                }}
              />
              <input
                type="text"
                required
                placeholder="Subject Name"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                style={{
                  flex: 2,
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  fontSize: 13,
                }}
              />
              <select
                value={subjectType}
                onChange={(e) =>
                  setSubjectType(
                    e.target.value as "theory" | "lab" | "project" | "activity"
                  )
                }
                style={{
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  fontSize: 13,
                }}
              >
                <option value="theory">Theory</option>
                <option value="lab">Lab</option>
                <option value="project">Project</option>
                <option value="activity">Activity</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={subjectBusy}
              style={{
                padding: "9px 14px",
                borderRadius: 8,
                border: "none",
                background: "#0f172a",
                color: "#fff",
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              {subjectBusy ? "Adding..." : "+ Add Subject"}
            </button>
          </form>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {subjectsList.map((s) => (
              <span
                key={s.subjectId}
                style={{
                  padding: "6px 12px",
                  borderRadius: 999,
                  background: "#f1f5f9",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                {s.subjectCode}: {s.subjectName}
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* Teachers & Students Summary */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 24,
        }}
      >
        <section
          style={{
            background: "#fff",
            borderRadius: 16,
            padding: 24,
            border: "1px solid #e2e8f0",
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>
            Teachers ({teachers.length})
          </h2>
          {teachers.length === 0 ? (
            <p style={{ color: "#64748b", fontSize: 13 }}>
              No teachers have joined yet. Share code{" "}
              <strong>{school.schoolCode}</strong>.
            </p>
          ) : (
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {teachers.slice(0, 12).map((t) => (
                <li
                  key={t.staffId}
                  style={{
                    padding: "8px 0",
                    borderBottom: "1px solid #f1f5f9",
                    fontSize: 13,
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span>
                    <strong>{t.staffName}</strong> ({t.staffNumber})
                  </span>
                  <span style={{ color: "#64748b" }}>{t.department || "-"}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          style={{
            background: "#fff",
            borderRadius: 16,
            padding: 24,
            border: "1px solid #e2e8f0",
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>
            Students ({students.length})
          </h2>
          {students.length === 0 ? (
            <p style={{ color: "#64748b", fontSize: 13 }}>
              No students have joined yet. Share code{" "}
              <strong>{school.schoolCode}</strong>.
            </p>
          ) : (
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {students.slice(0, 12).map((st) => (
                <li
                  key={st.studentId}
                  style={{
                    padding: "8px 0",
                    borderBottom: "1px solid #f1f5f9",
                    fontSize: 13,
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span>
                    <strong>{st.studentName}</strong>
                  </span>
                  <span style={{ color: "#64748b" }}>{st.usnNumber || "-"}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
