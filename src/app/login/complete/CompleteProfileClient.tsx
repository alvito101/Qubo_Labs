"use client";

import { useMemo, useState } from "react";
import type { PendingGoogleProfile } from "@/lib/auth";

interface SchoolOption {
  schoolId: number;
  schoolName: string;
  schoolCode: string;
}

interface ClassOption {
  classId: number;
  schoolId: number;
  className: string;
  section: string | null;
  semester: string | null;
}

export default function CompleteProfileClient({
  pending,
  schools,
  classes,
}: {
  pending: PendingGoogleProfile;
  schools: SchoolOption[];
  classes: ClassOption[];
}) {
  const [role, setRole] = useState<"student" | "staff" | "admin">(
    schools.length === 0 ? "admin" : "student"
  );
  const [name, setName] = useState(pending.name);
  const [schoolId, setSchoolId] = useState<number>(schools[0]?.schoolId ?? 0);
  const [schoolCodeFilter, setSchoolCodeFilter] = useState("");
  const [newSchoolName, setNewSchoolName] = useState("");
  const [newSchoolCode, setNewSchoolCode] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [department, setDepartment] = useState("Computer Science");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const filteredSchools = useMemo(() => {
    const q = schoolCodeFilter.trim().toLowerCase();
    if (!q) return schools;
    return schools.filter(
      (s) =>
        s.schoolName.toLowerCase().includes(q) ||
        s.schoolCode.toLowerCase().includes(q)
    );
  }, [schools, schoolCodeFilter]);

  const activeSchoolId = useMemo(() => {
    if (filteredSchools.some((s) => s.schoolId === schoolId)) return schoolId;
    return filteredSchools[0]?.schoolId ?? 0;
  }, [filteredSchools, schoolId]);

  const schoolClasses = useMemo(
    () => classes.filter((c) => c.schoolId === activeSchoolId),
    [classes, activeSchoolId]
  );

  const [classId, setClassId] = useState<number>(0);
  const effectiveClassId = useMemo(() => {
    if (schoolClasses.some((c) => c.classId === classId)) return classId;
    return schoolClasses[0]?.classId ?? 0;
  }, [schoolClasses, classId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          name,
          schoolId: role !== "admin" ? activeSchoolId : undefined,
          schoolName: role === "admin" ? newSchoolName : undefined,
          schoolCode: role === "admin" ? newSchoolCode : undefined,
          identifier: role !== "admin" ? identifier : undefined,
          classId: role === "student" ? effectiveClassId : undefined,
          department: role === "staff" ? department : undefined,
        }),
      });
      const data = await res.json();
      if (data.success && data.redirect) {
        window.location.href = data.redirect;
      } else {
        setError(data.message || "Could not save profile.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #0f172a 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 480,
          background: "#ffffff",
          borderRadius: 20,
          padding: "32px 28px",
          boxShadow: "0 25px 50px rgba(0, 0, 0, 0.35)",
          color: "#0f172a",
        }}
      >
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>
          Welcome to Qubo Labs
        </h1>
        <p style={{ color: "#64748b", fontSize: 14, marginBottom: 20 }}>
          Signed in as <strong>{pending.email}</strong>. Register a new school
          as Admin, or join an existing school as Teacher or Student.
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
            {(
              [
                { id: "student", label: "Student" },
                { id: "staff", label: "Teacher" },
                { id: "admin", label: "School Admin" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRole(tab.id)}
                style={{
                  flex: 1,
                  padding: "10px 8px",
                  borderRadius: 10,
                  border:
                    role === tab.id
                      ? "2px solid #3b82f6"
                      : "1px solid #cbd5e1",
                  background: role === tab.id ? "#eff6ff" : "#fff",
                  color: role === tab.id ? "#1d4ed8" : "#475569",
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label
            style={{
              display: "block",
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 6,
            }}
          >
            Your Full Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              marginBottom: 14,
              fontSize: 14,
            }}
          />

          {role === "admin" ? (
            <>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 600,
                  marginBottom: 6,
                }}
              >
                School / Institution Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Springfield Institute of Technology"
                value={newSchoolName}
                onChange={(e) => setNewSchoolName(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  marginBottom: 14,
                  fontSize: 14,
                }}
              />

              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 600,
                  marginBottom: 6,
                }}
              >
                Custom School Join Code (Optional)
              </label>
              <input
                type="text"
                placeholder="Leave blank to auto-generate (e.g. SPRIN-4821)"
                value={newSchoolCode}
                onChange={(e) => setNewSchoolCode(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  marginBottom: 18,
                  fontSize: 14,
                }}
              />
            </>
          ) : (
            <>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 600,
                  marginBottom: 6,
                }}
              >
                Find Your School (by Name or Join Code)
              </label>
              <input
                type="text"
                placeholder="Search school name or code..."
                value={schoolCodeFilter}
                onChange={(e) => setSchoolCodeFilter(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  marginBottom: 8,
                  fontSize: 13,
                }}
              />

              <select
                value={activeSchoolId}
                onChange={(e) => setSchoolId(Number(e.target.value))}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  marginBottom: 14,
                  fontSize: 14,
                }}
              >
                {filteredSchools.length === 0 ? (
                  <option value={0}>No matching schools found</option>
                ) : (
                  filteredSchools.map((s) => (
                    <option key={s.schoolId} value={s.schoolId}>
                      {s.schoolName} ({s.schoolCode})
                    </option>
                  ))
                )}
              </select>

              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 600,
                  marginBottom: 6,
                }}
              >
                {role === "student" ? "USN / Roll Number" : "Teacher / Staff ID"}
              </label>
              <input
                type="text"
                required
                placeholder={
                  role === "student" ? "e.g. 1MJ23CS001" : "e.g. PROF101"
                }
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  marginBottom: 14,
                  fontSize: 14,
                }}
              />

              {role === "student" ? (
                <>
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
                    value={effectiveClassId}
                    onChange={(e) => setClassId(Number(e.target.value))}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: 8,
                      border: "1px solid #cbd5e1",
                      marginBottom: 18,
                      fontSize: 14,
                    }}
                  >
                    {schoolClasses.length === 0 ? (
                      <option value={0}>
                        No classes created by this school&apos;s Admin yet
                      </option>
                    ) : (
                      schoolClasses.map((c) => (
                        <option key={c.classId} value={c.classId}>
                          {c.className} {c.section || ""}{" "}
                          {c.semester ? `(${c.semester})` : ""}
                        </option>
                      ))
                    )}
                  </select>
                </>
              ) : (
                <>
                  <label
                    style={{
                      display: "block",
                      fontSize: 13,
                      fontWeight: 600,
                      marginBottom: 6,
                    }}
                  >
                    Department
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: 8,
                      border: "1px solid #cbd5e1",
                      marginBottom: 18,
                      fontSize: 14,
                    }}
                  />
                </>
              )}
            </>
          )}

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
            {loading ? "Saving..." : "Continue to Dashboard"}
          </button>
        </form>
      </div>
    </main>
  );
}
