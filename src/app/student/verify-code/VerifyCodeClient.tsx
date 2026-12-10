"use client";

import { useState } from "react";
import Link from "next/link";

export default function VerifyCodeClient({
  sessionId,
  sessionTitle,
  seatNumber,
  verificationCode,
  initialStatus,
  initialNoNeighbours,
}: {
  sessionId: number;
  sessionTitle: string;
  seatNumber: string;
  verificationCode: string;
  initialStatus: "scanned" | "verified";
  initialNoNeighbours: boolean;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [noNeighbours, setNoNeighbours] = useState(initialNoNeighbours);
  const [neighborCode, setNeighborCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleVerifyNeighbor(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/student/verify-attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          neighborCode,
          noNeighbours: false,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus("verified");
        setMessage(data.message);
      } else {
        setError(data.message || "Verification failed.");
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  async function handleNoNeighbours() {
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/student/verify-attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          noNeighbours: true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setNoNeighbours(true);
        setMessage(
          "Marked as no neighbours. Your instructor can approve your seat from Live View."
        );
      } else {
        setError(data.message || "Failed to update.");
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 16,
        padding: 28,
        border: "1px solid #e2e8f0",
      }}
    >
      <Link
        href="/student"
        style={{
          color: "#3b82f6",
          fontSize: 13,
          fontWeight: 600,
          textDecoration: "none",
        }}
      >
        ← Back to Dashboard
      </Link>

      <h1 style={{ fontSize: 22, fontWeight: 700, marginTop: 12, marginBottom: 4 }}>
        Peer Verification
      </h1>
      <p style={{ color: "#64748b", fontSize: 14, marginBottom: 20 }}>
        {sessionTitle} • Seat <strong>{seatNumber}</strong>
      </p>

      <div
        style={{
          background: "#eff6ff",
          border: "1px solid #bfdbfe",
          borderRadius: 14,
          padding: 20,
          textAlign: "center",
          marginBottom: 22,
        }}
      >
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: "#1d4ed8",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            marginBottom: 6,
          }}
        >
          Your 4-Digit Verification Code
        </div>
        <div
          style={{
            fontSize: 38,
            fontWeight: 800,
            letterSpacing: "0.2em",
            color: "#0f172a",
          }}
        >
          {verificationCode}
        </div>
        <p style={{ fontSize: 13, color: "#475569", marginTop: 6 }}>
          Share this code with your immediate left or right neighbor.
        </p>
      </div>

      {status === "verified" ? (
        <div
          style={{
            background: "#ecfdf5",
            border: "1px solid #a7f3d0",
            color: "#065f46",
            padding: 16,
            borderRadius: 12,
            fontWeight: 600,
            textAlign: "center",
          }}
        >
          ✓ Your attendance is verified for this session!
        </div>
      ) : (
        <>
          {noNeighbours && (
            <div
              style={{
                background: "#fffbeb",
                border: "1px solid #fde68a",
                color: "#92400e",
                padding: 14,
                borderRadius: 12,
                fontSize: 13,
                marginBottom: 16,
              }}
            >
              Marked as <strong>No Neighbours</strong> — waiting for staff
              approval (or enter a neighbor&apos;s code if someone sits next to
              you).
            </div>
          )}

          {error && (
            <div
              style={{
                background: "#fef2f2",
                border: "1px solid #fecaca",
                color: "#b91c1c",
                padding: 12,
                borderRadius: 10,
                fontSize: 13,
                marginBottom: 14,
              }}
            >
              {error}
            </div>
          )}

          {message && (
            <div
              style={{
                background: "#ecfdf5",
                border: "1px solid #a7f3d0",
                color: "#047857",
                padding: 12,
                borderRadius: 10,
                fontSize: 13,
                marginBottom: 14,
              }}
            >
              {message}
            </div>
          )}

          <form onSubmit={handleVerifyNeighbor}>
            <label
              style={{
                display: "block",
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 6,
              }}
            >
              Enter Neighbor&apos;s 4-Digit Code
            </label>
            <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
              <input
                type="text"
                maxLength={4}
                required
                placeholder="e.g. 4821"
                value={neighborCode}
                onChange={(e) => setNeighborCode(e.target.value)}
                style={{
                  flex: 1,
                  padding: "12px 14px",
                  borderRadius: 10,
                  border: "1px solid #cbd5e1",
                  fontSize: 18,
                  letterSpacing: "0.15em",
                  textAlign: "center",
                }}
              />
              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: "12px 22px",
                  borderRadius: 10,
                  border: "none",
                  background: "#16a34a",
                  color: "#fff",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {loading ? "..." : "Verify"}
              </button>
            </div>
          </form>

          <button
            type="button"
            disabled={loading}
            onClick={handleNoNeighbours}
            style={{
              width: "100%",
              padding: "11px 16px",
              borderRadius: 10,
              border: "1px solid #cbd5e1",
              background: "#f8fafc",
              color: "#334155",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            I Have No Immediate Neighbours
          </button>
        </>
      )}
    </div>
  );
}
