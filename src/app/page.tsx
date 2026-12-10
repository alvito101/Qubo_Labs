import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function HomePage() {
  const session = await getSession();
  if (session) {
    if (session.userType === "admin") redirect("/admin");
    redirect(session.userType === "staff" ? "/staff" : "/student");
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)",
        color: "#f8fafc",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header
        style={{
          maxWidth: 1120,
          width: "100%",
          margin: "0 auto",
          padding: "24px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: "linear-gradient(135deg, #3b82f6, #6366f1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: 18,
            }}
          >
            Q
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em" }}>
            Qubo Labs
          </span>
        </div>

        <Link
          href="/login"
          style={{
            background: "#3b82f6",
            color: "#ffffff",
            padding: "10px 20px",
            borderRadius: 10,
            fontWeight: 600,
            textDecoration: "none",
            fontSize: 14,
          }}
        >
          Sign In
        </Link>
      </header>

      <section
        style={{
          maxWidth: 1120,
          width: "100%",
          margin: "0 auto",
          padding: "56px 24px 80px",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div style={{ maxWidth: 680 }}>
          <span
            style={{
              display: "inline-block",
              padding: "6px 14px",
              borderRadius: 999,
              background: "rgba(59, 130, 246, 0.15)",
              border: "1px solid rgba(59, 130, 246, 0.35)",
              color: "#93c5fd",
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 20,
            }}
          >
            Smart Attendance Management
          </span>
          <h1
            style={{
              fontSize: "clamp(2.2rem, 5vw, 3.5rem)",
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              marginBottom: 20,
            }}
          >
            Fraud-proof classroom attendance with QR &amp; peer verification.
          </h1>
          <p
            style={{
              fontSize: 18,
              lineHeight: 1.6,
              color: "#94a3b8",
              marginBottom: 32,
            }}
          >
            Students scan their seat QR code and verify with an immediate
            neighbor. Staff monitor live seat maps, approve edge cases, and
            export print-ready attendance reports.
          </p>

          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <Link
              href="/login"
              style={{
                background: "linear-gradient(135deg, #3b82f6, #6366f1)",
                color: "#ffffff",
                padding: "14px 28px",
                borderRadius: 12,
                fontWeight: 600,
                textDecoration: "none",
                fontSize: 16,
                boxShadow: "0 10px 25px rgba(59, 130, 246, 0.3)",
              }}
            >
              Continue with Google →
            </Link>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 20,
            marginTop: 64,
          }}
        >
          {[
            {
              title: "Seat-Based QR Scanning",
              desc: "Each seminar hall seat has a unique QR code validated against the active session's hall.",
            },
            {
              title: "4-Digit Peer Verification",
              desc: "Adjacent students exchange 4-digit codes in the same row for mutual verification.",
            },
            {
              title: "Live Seat Map & Reports",
              desc: "Staff see real-time occupancy, approve solo seats, and print PDF attendance sheets.",
            },
          ].map((item) => (
            <div
              key={item.title}
              style={{
                background: "rgba(30, 41, 59, 0.7)",
                border: "1px solid rgba(148, 163, 184, 0.15)",
                borderRadius: 16,
                padding: 24,
              }}
            >
              <h3
                style={{
                  fontSize: 17,
                  fontWeight: 600,
                  marginBottom: 8,
                  color: "#f1f5f9",
                }}
              >
                {item.title}
              </h3>
              <p style={{ fontSize: 14, lineHeight: 1.55, color: "#94a3b8" }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
