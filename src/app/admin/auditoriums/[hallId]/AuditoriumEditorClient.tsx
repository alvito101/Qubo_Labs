"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";

interface HallInfo {
  hallId: number;
  hallName: string;
  roomNumber: string;
  capacity: number;
  rowsCount: number;
  colsCount: number;
}

interface SeatItem {
  seatId: number;
  seatNumber: string;
  rowNumber: number;
  seatPosition: number;
  qrCode: string;
  isActive: boolean;
}

export default function AuditoriumEditorClient({
  hall,
  initialSeats,
}: {
  hall: HallInfo;
  initialSeats: SeatItem[];
}) {
  const [seats, setSeats] = useState<SeatItem[]>(initialSeats);
  const [capacity, setCapacity] = useState(hall.capacity);
  const [showQRs, setShowQRs] = useState(false);
  const [qrImages, setQrImages] = useState<Record<number, string>>({});
  const [savingId, setSavingId] = useState<number | null>(null);

  const rowsGrouped = useMemo(() => {
    const map = new Map<number, SeatItem[]>();
    for (const s of seats) {
      const list = map.get(s.rowNumber) ?? [];
      list.push(s);
      map.set(s.rowNumber, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [seats]);

  useEffect(() => {
    if (!showQRs) return;
    let cancelled = false;

    async function generateAll() {
      const active = seats.filter((s) => s.isActive);
      const out: Record<number, string> = {};
      for (const s of active) {
        out[s.seatId] = await QRCode.toDataURL(s.qrCode, {
          width: 140,
          margin: 1,
        });
      }
      if (!cancelled) setQrImages(out);
    }

    generateAll();
    return () => {
      cancelled = true;
    };
  }, [showQRs, seats]);

  async function toggleSeat(seat: SeatItem) {
    setSavingId(seat.seatId);
    const nextActive = !seat.isActive;
    try {
      const res = await fetch(`/api/admin/halls/${hall.hallId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seatId: seat.seatId, isActive: nextActive }),
      });
      const data = await res.json();
      if (data.success) {
        setSeats((prev) =>
          prev.map((s) =>
            s.seatId === seat.seatId ? { ...s, isActive: nextActive } : s
          )
        );
        if (typeof data.capacity === "number") setCapacity(data.capacity);
      }
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 14,
          marginBottom: 22,
        }}
      >
        <div>
          <Link
            href="/admin"
            style={{
              color: "#3b82f6",
              fontSize: 13,
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            ← Back to School Admin
          </Link>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginTop: 8 }}>
            {hall.hallName} — Layout Editor
          </h1>
          <p style={{ color: "#64748b", fontSize: 14 }}>
            Room {hall.roomNumber} • <strong>{capacity}</strong> active seats.
            Click any seat below to toggle it between{" "}
            <strong>Active Seat</strong> and <strong>Aisle / Empty</strong>.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            type="button"
            onClick={() => setShowQRs((v) => !v)}
            style={{
              padding: "10px 16px",
              borderRadius: 10,
              border: "1px solid #cbd5e1",
              background: "#fff",
              color: "#0f172a",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {showQRs ? "Hide Seat QR Codes" : "Generate Seat QR Codes"}
          </button>
          {showQRs && (
            <button
              type="button"
              onClick={() => window.print()}
              style={{
                padding: "10px 16px",
                borderRadius: 10,
                border: "none",
                background: "#2563eb",
                color: "#fff",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Print QR Sheets
            </button>
          )}
        </div>
      </div>

      {/* Interactive Grid */}
      <section
        style={{
          background: "#fff",
          borderRadius: 16,
          padding: 24,
          border: "1px solid #e2e8f0",
          overflowX: "auto",
          marginBottom: 24,
        }}
      >
        <div
          style={{
            textAlign: "center",
            padding: "8px 16px",
            background: "#0f172a",
            color: "#f8fafc",
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.1em",
            marginBottom: 20,
          }}
        >
          STAGE / PODIUM / SCREEN
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {rowsGrouped.map(([rowNum, rowSeats]) => (
            <div
              key={rowNum}
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              <span
                style={{
                  width: 52,
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#64748b",
                  flexShrink: 0,
                }}
              >
                Row {rowNum}
              </span>
              <div style={{ display: "flex", gap: 6 }}>
                {rowSeats.map((seat) => (
                  <button
                    key={seat.seatId}
                    type="button"
                    disabled={savingId === seat.seatId}
                    onClick={() => toggleSeat(seat)}
                    title={
                      seat.isActive
                        ? `${seat.seatNumber} (Active — click to make aisle)`
                        : `${seat.seatNumber} (Aisle — click to activate)`
                    }
                    style={{
                      minWidth: 44,
                      height: 36,
                      borderRadius: 7,
                      border: seat.isActive
                        ? "1px solid #2563eb"
                        : "1px dashed #cbd5e1",
                      background: seat.isActive ? "#eff6ff" : "#f8fafc",
                      color: seat.isActive ? "#1d4ed8" : "#94a3b8",
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: "pointer",
                      opacity: savingId === seat.seatId ? 0.5 : 1,
                    }}
                  >
                    {seat.isActive ? seat.seatNumber : "—"}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Printable QR Codes Grid */}
      {showQRs && (
        <section
          style={{
            background: "#fff",
            borderRadius: 16,
            padding: 24,
            border: "1px solid #e2e8f0",
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>
            Printable Seat QR Codes ({seats.filter((s) => s.isActive).length})
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
              gap: 14,
            }}
          >
            {seats
              .filter((s) => s.isActive)
              .map((s) => (
                <div
                  key={s.seatId}
                  style={{
                    border: "1px solid #cbd5e1",
                    borderRadius: 10,
                    padding: 12,
                    textAlign: "center",
                    breakInside: "avoid",
                  }}
                >
                  {qrImages[s.seatId] ? (
                    <img
                      src={qrImages[s.seatId]}
                      alt={`QR for ${s.seatNumber}`}
                      style={{ width: 120, height: 120, margin: "0 auto" }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 120,
                        height: 120,
                        margin: "0 auto",
                        background: "#f1f5f9",
                      }}
                    />
                  )}
                  <div style={{ fontWeight: 700, fontSize: 15, marginTop: 6 }}>
                    {s.seatNumber}
                  </div>
                  <div style={{ fontSize: 11, color: "#64748b" }}>
                    {hall.hallName}
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
