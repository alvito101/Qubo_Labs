"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Html5Qrcode } from "html5-qrcode";

export default function ScanQrClient({
  sessionId,
  sessionTitle,
  hallName,
  roomNumber,
}: {
  sessionId: number;
  sessionTitle: string;
  hallName: string;
  roomNumber: string;
}) {
  const [mode, setMode] = useState<"qr" | "manual">("qr");
  const [seatNumber, setSeatNumber] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const handledScanRef = useRef(false);

  useEffect(() => {
    if (mode !== "qr") return;

    handledScanRef.current = false;
    const scanner = new Html5Qrcode("qr-reader");
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        async (decodedText) => {
          if (handledScanRef.current) return;
          handledScanRef.current = true;
          setSubmitting(true);
          setError("");
          try {
            const res = await fetch("/api/student/submit-scan", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ sessionId, qrCode: decodedText }),
            });
            const data = await res.json();
            if (data.success) {
              await scanner.stop().catch(() => {});
              window.location.href = "/student/verify-code";
            } else {
              setError(data.message || "Invalid QR code.");
              handledScanRef.current = false;
            }
          } catch {
            setError("Failed to submit scan.");
            handledScanRef.current = false;
          } finally {
            setSubmitting(false);
          }
        },
        () => {}
      )
      .catch(() => {
        setError(
          "Camera could not be started. You can use Manual Seat Entry below."
        );
      });

    return () => {
      scanner.stop().catch(() => {});
    };
  }, [mode, sessionId]);

  async function handleManualSeat(entryType: "manual_seat" | "no_qr") {
    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/student/submit-manual-seat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          entryType,
          seatNumber: entryType === "manual_seat" ? seatNumber : undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage(data.message || "Attendance recorded.");
        setTimeout(() => {
          window.location.href = "/student/verify-code";
        }, 800);
      } else {
        setError(data.message || "Failed to record attendance.");
      }
    } catch {
      setError("Network error.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 16,
        padding: 24,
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
        Scan Seat QR Code
      </h1>
      <p style={{ color: "#64748b", fontSize: 14, marginBottom: 18 }}>
        {sessionTitle} • {hallName} (Room {roomNumber})
      </p>

      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <button
          type="button"
          onClick={() => setMode("qr")}
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: 10,
            border: mode === "qr" ? "2px solid #3b82f6" : "1px solid #cbd5e1",
            background: mode === "qr" ? "#eff6ff" : "#fff",
            color: mode === "qr" ? "#1d4ed8" : "#475569",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Camera QR Scan
        </button>
        <button
          type="button"
          onClick={() => setMode("manual")}
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: 10,
            border:
              mode === "manual" ? "2px solid #3b82f6" : "1px solid #cbd5e1",
            background: mode === "manual" ? "#eff6ff" : "#fff",
            color: mode === "manual" ? "#1d4ed8" : "#475569",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Manual / No QR
        </button>
      </div>

      {error && (
        <div
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#b91c1c",
            padding: 12,
            borderRadius: 10,
            fontSize: 13,
            marginBottom: 16,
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
            marginBottom: 16,
          }}
        >
          {message}
        </div>
      )}

      {mode === "qr" ? (
        <div>
          <div
            id="qr-reader"
            style={{
              width: "100%",
              borderRadius: 12,
              overflow: "hidden",
              background: "#0f172a",
            }}
          />
          <p
            style={{
              color: "#64748b",
              fontSize: 13,
              marginTop: 12,
              textAlign: "center",
            }}
          >
            Point your camera at the QR code on your desk.
          </p>
        </div>
      ) : (
        <div>
          <label
            style={{
              display: "block",
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 6,
            }}
          >
            Enter Seat Number (e.g. A1, B4)
          </label>
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <input
              type="text"
              placeholder="A1"
              value={seatNumber}
              onChange={(e) => setSeatNumber(e.target.value)}
              style={{
                flex: 1,
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                fontSize: 14,
              }}
            />
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleManualSeat("manual_seat")}
              style={{
                padding: "10px 18px",
                borderRadius: 8,
                border: "none",
                background: "#3b82f6",
                color: "#fff",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Submit Seat
            </button>
          </div>

          <div
            style={{
              borderTop: "1px solid #e2e8f0",
              paddingTop: 16,
              marginTop: 12,
            }}
          >
            <p style={{ fontSize: 13, color: "#64748b", marginBottom: 10 }}>
              Sitting in a seat without a QR code? Record your presence for
              staff approval:
            </p>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleManualSeat("no_qr")}
              style={{
                width: "100%",
                padding: "11px 16px",
                borderRadius: 10,
                border: "1px solid #cbd5e1",
                background: "#f8fafc",
                color: "#0f172a",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              No QR Code Available (Request Staff Verification)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
