import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import QuboLogo from "@/components/QuboLogo";

const PREVIEW_ROWS = [
  ["V", "V", "V", "A", "V", "P", "V", "V"],
  ["V", "V", "P", "A", "V", "V", "V", "E"],
  ["V", "E", "V", "A", "P", "V", "E", "V"],
  ["E", "V", "V", "A", "V", "V", "B", "E"],
];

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
        background: "#070b14",
        color: "#f8fafc",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle ambient background glows */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -180,
          left: "12%",
          width: 560,
          height: 560,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(79,70,229,0.22) 0%, rgba(79,70,229,0) 70%)",
          pointerEvents: "none",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 80,
          right: "5%",
          width: 480,
          height: 480,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(6,182,212,0.16) 0%, rgba(6,182,212,0) 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Top Navigation */}
      <header
        style={{
          maxWidth: 1160,
          margin: "0 auto",
          padding: "22px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "relative",
          zIndex: 10,
        }}
      >
        <Link href="/" style={{ textDecoration: "none" }}>
          <QuboLogo size={38} textColor="#f8fafc" />
        </Link>

        <nav style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <a
            href="#workflow"
            style={{
              color: "#94a3b8",
              textDecoration: "none",
              fontSize: 14,
              fontWeight: 500,
              padding: "8px 12px",
            }}
          >
            How It Works
          </a>
          <Link
            href="/login"
            style={{
              background: "linear-gradient(135deg, #4f46e5, #06b6d4)",
              color: "#ffffff",
              padding: "10px 20px",
              borderRadius: 10,
              fontWeight: 600,
              textDecoration: "none",
              fontSize: 14,
              boxShadow: "0 8px 20px rgba(37, 99, 235, 0.28)",
            }}
          >
            Sign In with Google
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section
        style={{
          maxWidth: 1160,
          margin: "0 auto",
          padding: "44px 24px 72px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 44,
          alignItems: "center",
          position: "relative",
          zIndex: 10,
        }}
      >
        <div>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 14px",
              borderRadius: 999,
              background: "rgba(79, 70, 229, 0.14)",
              border: "1px solid rgba(129, 140, 248, 0.3)",
              color: "#a5b4fc",
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: "0.04em",
              marginBottom: 22,
            }}
          >
            MULTI-SCHOOL • QR + PEER VERIFICATION
          </span>

          <h1
            style={{
              fontSize: "clamp(2.25rem, 4.4vw, 3.4rem)",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              marginBottom: 20,
              color: "#ffffff",
            }}
          >
            Classroom attendance that{" "}
            <span
              style={{
                background: "linear-gradient(90deg, #818cf8, #22d3ee)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              proves presence
            </span>{" "}
            in real time.
          </h1>

          <p
            style={{
              fontSize: 17,
              lineHeight: 1.65,
              color: "#94a3b8",
              marginBottom: 30,
              maxWidth: 540,
            }}
          >
            Register your school in seconds, design custom auditorium seating
            layouts with printable QR codes, and let teachers monitor live
            peer-verified attendance from any browser.
          </p>

          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <Link
              href="/login"
              style={{
                background: "linear-gradient(135deg, #4f46e5, #2563eb)",
                color: "#ffffff",
                padding: "14px 26px",
                borderRadius: 12,
                fontWeight: 600,
                textDecoration: "none",
                fontSize: 15,
                boxShadow: "0 12px 28px rgba(79, 70, 229, 0.35)",
              }}
            >
              Get Started with Google →
            </Link>
            <a
              href="#workflow"
              style={{
                background: "rgba(30, 41, 59, 0.7)",
                border: "1px solid rgba(148, 163, 184, 0.22)",
                color: "#e2e8f0",
                padding: "14px 22px",
                borderRadius: 12,
                fontWeight: 600,
                textDecoration: "none",
                fontSize: 15,
              }}
            >
              Explore Roles
            </a>
          </div>

          <div
            style={{
              display: "flex",
              gap: 28,
              marginTop: 34,
              paddingTop: 24,
              borderTop: "1px solid rgba(148, 163, 184, 0.14)",
              flexWrap: "wrap",
            }}
          >
            {[
              { value: "3 Roles", label: "Admin, Teacher & Student" },
              { value: "4-Digit", label: "Adjacent Peer Codes" },
              { value: "Live PDF", label: "Instant Attendance Reports" },
            ].map((stat) => (
              <div key={stat.label}>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#f8fafc" }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive-style Live Auditorium Preview Card */}
        <div
          style={{
            background: "rgba(15, 23, 42, 0.85)",
            border: "1px solid rgba(148, 163, 184, 0.18)",
            borderRadius: 20,
            padding: 24,
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.45)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <div>
              <div style={{ fontSize: 12, color: "#22d3ee", fontWeight: 700 }}>
                LIVE MONITOR PREVIEW
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}>
                Main Auditorium • Room 101
              </div>
            </div>
            <span
              style={{
                padding: "4px 10px",
                borderRadius: 999,
                background: "rgba(16, 185, 129, 0.16)",
                color: "#34d399",
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              ● 21 Verified
            </span>
          </div>

          <div
            style={{
              textAlign: "center",
              padding: "6px 12px",
              borderRadius: 8,
              background: "rgba(51, 65, 85, 0.45)",
              color: "#94a3b8",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.08em",
              marginBottom: 14,
            }}
          >
            STAGE / SCREEN
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {PREVIEW_ROWS.map((row, rIdx) => (
              <div
                key={rIdx}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(8, 1fr)",
                  gap: 6,
                }}
              >
                {row.map((cell, cIdx) => {
                  if (cell === "A") {
                    return <div key={cIdx} style={{ height: 28 }} />;
                  }
                  const bg =
                    cell === "V"
                      ? "#10b981"
                      : cell === "P"
                        ? "#f59e0b"
                        : cell === "B"
                          ? "#3b82f6"
                          : "rgba(51, 65, 85, 0.55)";
                  return (
                    <div
                      key={cIdx}
                      style={{
                        height: 28,
                        borderRadius: 6,
                        background: bg,
                        opacity: cell === "E" ? 0.6 : 0.95,
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 16,
              paddingTop: 14,
              borderTop: "1px solid rgba(148, 163, 184, 0.12)",
              fontSize: 11,
              color: "#94a3b8",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            <span>
              <strong style={{ color: "#10b981" }}>■</strong> Peer Verified
            </span>
            <span>
              <strong style={{ color: "#f59e0b" }}>■</strong> Scanned
            </span>
            <span>
              <strong style={{ color: "#3b82f6" }}>■</strong> Solo Approval
            </span>
            <span>
              <strong style={{ color: "#475569" }}>■</strong> Empty
            </span>
          </div>
        </div>
      </section>

      {/* Workflow / Roles Section */}
      <section
        id="workflow"
        style={{
          maxWidth: 1160,
          margin: "0 auto",
          padding: "24px 24px 80px",
          position: "relative",
          zIndex: 10,
        }}
      >
        <div style={{ marginBottom: 28 }}>
          <h2
            style={{
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              marginBottom: 8,
            }}
          >
            Built for every school, ready in minutes
          </h2>
          <p style={{ color: "#94a3b8", fontSize: 15 }}>
            One platform with dedicated workspaces for School Admins, Teachers,
            and Students.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 20,
          }}
        >
          {[
            {
              badge: "01 • SCHOOL ADMIN",
              title: "Design Auditoriums & Print QRs",
              desc: "Register your school to get a join code, add classes and subjects, customize auditorium seat grids with aisles, and print seat QR sheets.",
              accent: "#818cf8",
            },
            {
              badge: "02 • TEACHER / STAFF",
              title: "Live Seat Map & PDF Reports",
              desc: "Launch a session in one click, watch students check in live every 3 seconds, approve solo-seat requests, and export clean PDF reports.",
              accent: "#22d3ee",
            },
            {
              badge: "03 • STUDENT",
              title: "Scan Seat & Verify Neighbor",
              desc: "Scan the desk QR code with your phone camera, exchange 4-digit codes with your row neighbor, and track subject-wise attendance.",
              accent: "#34d399",
            },
          ].map((card) => (
            <div
              key={card.title}
              style={{
                background: "rgba(15, 23, 42, 0.72)",
                border: "1px solid rgba(148, 163, 184, 0.16)",
                borderRadius: 16,
                padding: 24,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  color: card.accent,
                  marginBottom: 10,
                }}
              >
                {card.badge}
              </div>
              <h3
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  marginBottom: 8,
                  color: "#f8fafc",
                }}
              >
                {card.title}
              </h3>
              <p style={{ fontSize: 14, lineHeight: 1.6, color: "#94a3b8" }}>
                {card.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
