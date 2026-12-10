import Link from "next/link";
import type { SessionUser } from "@/lib/auth";

export default function PortalNav({ user }: { user: SessionUser }) {
  const homeHref =
    user.userType === "admin"
      ? "/admin"
      : user.userType === "staff"
        ? "/staff"
        : "/student";
  const fpHref =
    user.userType === "staff"
      ? "/staff/setup-fingerprint"
      : "/student/setup-fingerprint";

  return (
    <header
      style={{
        background: "#ffffff",
        borderBottom: "1px solid #e2e8f0",
        padding: "14px 24px",
        position: "sticky",
        top: 0,
        zIndex: 30,
      }}
    >
      <div
        style={{
          maxWidth: 1120,
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <Link
          href={homeHref}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            textDecoration: "none",
            color: "#0f172a",
            fontWeight: 700,
            fontSize: 18,
          }}
        >
          <span
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              background: "linear-gradient(135deg, #3b82f6, #6366f1)",
              color: "#fff",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
            }}
          >
            Q
          </span>
          <span>Qubo Labs</span>
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#0f172a" }}>
              {user.name}
            </div>
            <div style={{ fontSize: 12, color: "#64748b" }}>
              {user.identifier} • {user.userType.toUpperCase()}
            </div>
          </div>

          {user.userType !== "admin" && (
            <Link
              href={fpHref}
              style={{
                padding: "7px 12px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                color: "#334155",
                textDecoration: "none",
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              Fingerprint
            </Link>
          )}

          <a
            href="/api/auth/logout"
            style={{
              padding: "7px 12px",
              borderRadius: 8,
              background: "#fee2e2",
              color: "#b91c1c",
              textDecoration: "none",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Logout
          </a>
        </div>
      </div>
    </header>
  );
}
