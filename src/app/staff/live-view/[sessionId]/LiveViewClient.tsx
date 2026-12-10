"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

interface Seat {
  seatId: number;
  seatNumber: string;
  rowNumber: number;
  seatPosition: number;
  isActive: boolean;
}

interface AttendanceRecordItem {
  recordId: number;
  studentId: number;
  seatId: number;
  seatNumber: string;
  studentName: string;
  usnNumber: string | null;
  status: "scanned" | "verified";
  noNeighbours: boolean;
}

interface StudentListItem {
  studentId: number;
  usnNumber: string;
  studentName: string;
  seatNumber: string;
  status: "scanned" | "verified" | "not_marked";
  noNeighbours: boolean;
  marked: boolean;
}

interface LiveStats {
  totalStudents: number;
  totalMarked: number;
  totalVerified: number;
  totalNotMarked: number;
}

export default function LiveViewClient({
  sessionId,
  sessionName,
  className,
  hallName,
  roomNumber,
  status: initialStatus,
  seats,
}: {
  sessionId: number;
  sessionName: string;
  className: string;
  hallName: string;
  roomNumber: string;
  status: "active" | "ended";
  seats: Seat[];
}) {
  const [attendance, setAttendance] = useState<AttendanceRecordItem[]>([]);
  const [completeList, setCompleteList] = useState<StudentListItem[]>([]);
  const [stats, setStats] = useState<LiveStats>({
    totalStudents: 0,
    totalMarked: 0,
    totalVerified: 0,
    totalNotMarked: 0,
  });
  const [search, setSearch] = useState("");
  const [busyAction, setBusyAction] = useState(false);

  const fetchLive = useCallback(async () => {
    try {
      const res = await fetch(`/api/staff/live-data?session_id=${sessionId}`);
      const data = await res.json();
      if (data.success) {
        setAttendance(data.attendance || []);
        setCompleteList(data.completeList || []);
        if (data.stats) setStats(data.stats);
      }
    } catch {
      // ignore transient poll errors
    }
  }, [sessionId]);

  useEffect(() => {
    fetchLive();
    if (initialStatus !== "active") return;
    const id = setInterval(fetchLive, 3000);
    return () => clearInterval(id);
  }, [fetchLive, initialStatus]);

  const seatOccupancy = useMemo(() => {
    const map = new Map<number, AttendanceRecordItem>();
    for (const rec of attendance) {
      map.set(rec.seatId, rec);
    }
    return map;
  }, [attendance]);

  const rowsGrouped = useMemo(() => {
    const groups = new Map<number, Seat[]>();
    for (const s of seats) {
      const list = groups.get(s.rowNumber) ?? [];
      list.push(s);
      groups.set(s.rowNumber, list);
    }
    return Array.from(groups.entries()).sort((a, b) => a[0] - b[0]);
  }, [seats]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return completeList;
    return completeList.filter(
      (st) =>
        st.usnNumber.toLowerCase().includes(q) ||
        st.studentName.toLowerCase().includes(q)
    );
  }, [completeList, search]);

  async function handleManualVerify(
    studentId: number,
    action: "approve" | "reject"
  ) {
    setBusyAction(true);
    try {
      await fetch("/api/staff/manual-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, studentId, action }),
      });
      await fetchLive();
    } finally {
      setBusyAction(false);
    }
  }

  async function handleMarkPresent(studentId: number) {
    setBusyAction(true);
    try {
      await fetch("/api/staff/mark-manual-attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, studentId }),
      });
      await fetchLive();
    } finally {
      setBusyAction(false);
    }
  }

  async function handleEndSession() {
    if (!confirm("End this attendance session and finalize records?")) return;
    setBusyAction(true);
    const res = await fetch("/api/staff/end-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    });
    const data = await res.json();
    if (data.success) {
      window.location.href = `/staff/report/${sessionId}`;
    } else {
      setBusyAction(false);
      alert(data.message || "Failed to end session");
    }
  }

  async function handleCancelSession() {
    if (
      !confirm(
        "Cancel and DELETE this session and all its attendance records?"
      )
    )
      return;
    setBusyAction(true);
    const res = await fetch("/api/staff/cancel-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    });
    const data = await res.json();
    if (data.success) {
      window.location.href = "/staff";
    } else {
      setBusyAction(false);
      alert(data.message || "Failed to cancel session");
    }
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 16,
          flexWrap: "wrap",
          marginBottom: 24,
        }}
      >
        <div>
          <Link
            href="/staff"
            style={{
              color: "#3b82f6",
              fontSize: 13,
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            ← Back to Dashboard
          </Link>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginTop: 8 }}>
            {sessionName}
          </h1>
          <p style={{ color: "#64748b", fontSize: 14 }}>
            {className} • {hallName} (Room {roomNumber}) • Status:{" "}
            <strong style={{ textTransform: "uppercase" }}>
              {initialStatus}
            </strong>
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link
            href={`/staff/report/${sessionId}`}
            style={{
              padding: "10px 16px",
              borderRadius: 10,
              border: "1px solid #cbd5e1",
              background: "#fff",
              color: "#0f172a",
              fontWeight: 600,
              fontSize: 14,
              textDecoration: "none",
            }}
          >
            View Report
          </Link>
          {initialStatus === "active" && (
            <>
              <button
                type="button"
                disabled={busyAction}
                onClick={handleEndSession}
                style={{
                  padding: "10px 18px",
                  borderRadius: 10,
                  border: "none",
                  background: "#16a34a",
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                End Session
              </button>
              <button
                type="button"
                disabled={busyAction}
                onClick={handleCancelSession}
                style={{
                  padding: "10px 18px",
                  borderRadius: 10,
                  border: "none",
                  background: "#dc2626",
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                Cancel Session
              </button>
            </>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 14,
          marginBottom: 24,
        }}
      >
        {[
          { label: "Total Students", value: stats.totalStudents, color: "#0f172a" },
          { label: "Marked", value: stats.totalMarked, color: "#2563eb" },
          { label: "Verified", value: stats.totalVerified, color: "#16a34a" },
          { label: "Not Marked", value: stats.totalNotMarked, color: "#dc2626" },
        ].map((card) => (
          <div
            key={card.label}
            style={{
              background: "#fff",
              borderRadius: 14,
              padding: 18,
              border: "1px solid #e2e8f0",
            }}
          >
            <div style={{ fontSize: 13, color: "#64748b", marginBottom: 4 }}>
              {card.label}
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: card.color }}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Seat Map */}
      <section
        style={{
          background: "#fff",
          borderRadius: 16,
          padding: 22,
          border: "1px solid #e2e8f0",
          marginBottom: 24,
          overflowX: "auto",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 16,
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Live Seat Map</h2>
          <div style={{ display: "flex", gap: 14, fontSize: 12 }}>
            <span>
              <strong style={{ color: "#16a34a" }}>■</strong> Verified
            </span>
            <span>
              <strong style={{ color: "#d97706" }}>■</strong> Scanned (Pending)
            </span>
            <span>
              <strong style={{ color: "#2563eb" }}>■</strong> No Neighbours
            </span>
            <span>
              <strong style={{ color: "#94a3b8" }}>■</strong> Empty
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {rowsGrouped.map(([rowNum, rowSeats]) => (
            <div
              key={rowNum}
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              <span
                style={{
                  width: 44,
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#64748b",
                  flexShrink: 0,
                }}
              >
                Row {rowNum}
              </span>
              <div style={{ display: "flex", gap: 6, flexWrap: "nowrap" }}>
                {rowSeats.map((seat) => {
                  if (!seat.isActive) {
                    return (
                      <div
                        key={seat.seatId}
                        title="Aisle / Empty"
                        style={{
                          minWidth: 42,
                          height: 34,
                          borderRadius: 6,
                          border: "1px dashed #e2e8f0",
                        }}
                      />
                    );
                  }
                  const occ = seatOccupancy.get(seat.seatId);
                  let bg = "#e2e8f0";
                  let color = "#475569";
                  if (occ) {
                    if (occ.status === "verified") {
                      bg = "#16a34a";
                      color = "#fff";
                    } else if (occ.noNeighbours) {
                      bg = "#2563eb";
                      color = "#fff";
                    } else {
                      bg = "#f59e0b";
                      color = "#fff";
                    }
                  }
                  return (
                    <div
                      key={seat.seatId}
                      title={
                        occ
                          ? `${seat.seatNumber}: ${occ.studentName} (${occ.usnNumber})`
                          : `${seat.seatNumber}: Empty`
                      }
                      style={{
                        minWidth: 42,
                        height: 34,
                        borderRadius: 6,
                        background: bg,
                        color,
                        fontSize: 11,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "0 4px",
                      }}
                    >
                      {seat.seatNumber}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Student Attendance Table */}
      <section
        style={{
          background: "#fff",
          borderRadius: 16,
          padding: 22,
          border: "1px solid #e2e8f0",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 16,
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>
            Student Roster ({filteredStudents.length})
          </h2>
          <input
            type="search"
            placeholder="Search by USN or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: "9px 14px",
              borderRadius: 10,
              border: "1px solid #cbd5e1",
              fontSize: 14,
              minWidth: 240,
            }}
          />
        </div>

        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 14,
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: "2px solid #e2e8f0",
                  textAlign: "left",
                  color: "#64748b",
                  fontSize: 12,
                }}
              >
                <th style={{ padding: "10px 8px" }}>USN</th>
                <th style={{ padding: "10px 8px" }}>Name</th>
                <th style={{ padding: "10px 8px" }}>Seat</th>
                <th style={{ padding: "10px 8px" }}>Status</th>
                <th style={{ padding: "10px 8px" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((st) => (
                <tr
                  key={st.studentId}
                  style={{ borderBottom: "1px solid #f1f5f9" }}
                >
                  <td style={{ padding: "10px 8px", fontWeight: 600 }}>
                    {st.usnNumber}
                  </td>
                  <td style={{ padding: "10px 8px" }}>{st.studentName}</td>
                  <td style={{ padding: "10px 8px" }}>{st.seatNumber}</td>
                  <td style={{ padding: "10px 8px" }}>
                    {st.status === "verified" && (
                      <span
                        style={{
                          padding: "3px 9px",
                          borderRadius: 999,
                          background: "#dcfce7",
                          color: "#15803d",
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        Verified
                      </span>
                    )}
                    {st.status === "scanned" && (
                      <span
                        style={{
                          padding: "3px 9px",
                          borderRadius: 999,
                          background: st.noNeighbours ? "#dbeafe" : "#fef3c7",
                          color: st.noNeighbours ? "#1d4ed8" : "#b45309",
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {st.noNeighbours ? "Needs Approval" : "Pending Peer"}
                      </span>
                    )}
                    {st.status === "not_marked" && (
                      <span
                        style={{
                          padding: "3px 9px",
                          borderRadius: 999,
                          background: "#f1f5f9",
                          color: "#64748b",
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        Not Marked
                      </span>
                    )}
                  </td>
                  <td style={{ padding: "10px 8px" }}>
                    {st.status === "scanned" && st.noNeighbours && (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={() =>
                            handleManualVerify(st.studentId, "approve")
                          }
                          style={{
                            padding: "5px 10px",
                            borderRadius: 6,
                            border: "none",
                            background: "#16a34a",
                            color: "#fff",
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={() =>
                            handleManualVerify(st.studentId, "reject")
                          }
                          style={{
                            padding: "5px 10px",
                            borderRadius: 6,
                            border: "none",
                            background: "#ef4444",
                            color: "#fff",
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                    {st.status === "not_marked" && (
                      <button
                        type="button"
                        disabled={busyAction}
                        onClick={() => handleMarkPresent(st.studentId)}
                        style={{
                          padding: "5px 10px",
                          borderRadius: 6,
                          border: "1px solid #cbd5e1",
                          background: "#fff",
                          color: "#0f172a",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Mark Present
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
