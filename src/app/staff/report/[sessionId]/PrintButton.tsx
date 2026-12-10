"use client";

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      style={{
        padding: "10px 18px",
        borderRadius: 10,
        border: "none",
        background: "#2563eb",
        color: "#fff",
        fontWeight: 600,
        fontSize: 14,
        cursor: "pointer",
      }}
    >
      Print / Save as PDF
    </button>
  );
}
