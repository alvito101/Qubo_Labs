"use client";

import { useState } from "react";
import Link from "next/link";

const ERROR_MESSAGES: Record<string, string> = {
  oauth_not_configured:
    "Google OAuth is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.",
  google_auth_failed: "Google sign-in was cancelled or failed.",
  invalid_state: "Security state mismatch. Please try signing in again.",
  token_exchange_failed: "Could not complete Google token exchange.",
  userinfo_failed: "Could not retrieve your Google profile.",
  missing_email: "Your Google account did not return an email address.",
  oauth_error: "An unexpected error occurred during Google sign-in.",
};

export default function LoginClient({ error }: { error?: string }) {
  const [showFingerprint, setShowFingerprint] = useState(false);
  const [fpRole, setFpRole] = useState<"student" | "staff">("student");
  const [fpIdentifier, setFpIdentifier] = useState("");
  const [fpError, setFpError] = useState("");
  const [fpLoading, setFpLoading] = useState(false);

  async function handleFingerprintLogin(e: React.FormEvent) {
    e.preventDefault();
    setFpError("");
    setFpLoading(true);
    try {
      const startRes = await fetch("/api/fingerprint/auth-start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: fpIdentifier, userType: fpRole }),
      });
      const startData = await startRes.json();
      if (!startData.success) {
        setFpError(startData.message || "Fingerprint not enabled.");
        setFpLoading(false);
        return;
      }

      const opts = startData.options;
      const challengeBytes = Uint8Array.from(
        opts.challenge.match(/.{1,2}/g).map((b: string) => parseInt(b, 16))
      );

      const assertion = (await navigator.credentials.get({
        publicKey: {
          challenge: challengeBytes,
          rpId: opts.rpId,
          allowCredentials: opts.allowCredentials.map((c: { id: string }) => ({
            type: "public-key",
            id: Uint8Array.from(atob(c.id), (ch) => ch.charCodeAt(0)),
          })),
          userVerification: "required",
          timeout: opts.timeout,
        },
      })) as PublicKeyCredential | null;

      if (!assertion) {
        setFpError("Biometric prompt was cancelled.");
        setFpLoading(false);
        return;
      }

      const credIdBase64 = btoa(
        String.fromCharCode(...new Uint8Array(assertion.rawId))
      );

      const completeRes = await fetch("/api/fingerprint/auth-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credentialId: credIdBase64,
          userType: fpRole,
        }),
      });
      const completeData = await completeRes.json();
      if (completeData.success && completeData.redirect) {
        window.location.href = completeData.redirect;
      } else {
        setFpError(completeData.message || "Fingerprint login failed.");
      }
    } catch (err) {
      setFpError(
        err instanceof Error ? err.message : "WebAuthn authentication failed."
      );
    } finally {
      setFpLoading(false);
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
          maxWidth: 440,
          background: "#ffffff",
          borderRadius: 20,
          padding: "36px 32px",
          boxShadow: "0 25px 50px rgba(0, 0, 0, 0.35)",
          color: "#0f172a",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              textDecoration: "none",
              color: "#0f172a",
              marginBottom: 12,
            }}
          >
            <span
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: "linear-gradient(135deg, #3b82f6, #6366f1)",
                color: "#fff",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 18,
              }}
            >
              Q
            </span>
            <span style={{ fontSize: 22, fontWeight: 700 }}>Qubo Labs</span>
          </Link>
          <p style={{ color: "#64748b", fontSize: 14 }}>
            Sign in with your Google account to access Student or Staff portals
          </p>
        </div>

        {error && (
          <div
            style={{
              background: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#b91c1c",
              padding: "12px 14px",
              borderRadius: 10,
              fontSize: 13,
              marginBottom: 20,
            }}
          >
            {ERROR_MESSAGES[error] || "Authentication failed. Please try again."}
          </div>
        )}

        <a
          href="/api/auth/google"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            width: "100%",
            padding: "14px 20px",
            borderRadius: 12,
            border: "1px solid #cbd5e1",
            background: "#ffffff",
            color: "#0f172a",
            fontWeight: 600,
            fontSize: 15,
            textDecoration: "none",
            boxShadow: "0 2px 6px rgba(15, 23, 42, 0.06)",
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          Continue with Google
        </a>

        <div
          style={{
            marginTop: 24,
            paddingTop: 20,
            borderTop: "1px solid #e2e8f0",
            textAlign: "center",
          }}
        >
          <button
            type="button"
            onClick={() => setShowFingerprint((v) => !v)}
            style={{
              background: "transparent",
              border: "none",
              color: "#3b82f6",
              fontWeight: 600,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            {showFingerprint
              ? "Hide Fingerprint Sign-In"
              : "Use Fingerprint / Biometric Sign-In"}
          </button>

          {showFingerprint && (
            <form
              onSubmit={handleFingerprintLogin}
              style={{ marginTop: 16, textAlign: "left" }}
            >
              <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                {(["student", "staff"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setFpRole(r)}
                    style={{
                      flex: 1,
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: "1px solid #cbd5e1",
                      background: fpRole === r ? "#eff6ff" : "#fff",
                      color: fpRole === r ? "#1d4ed8" : "#475569",
                      fontWeight: 600,
                      fontSize: 13,
                      cursor: "pointer",
                      textTransform: "capitalize",
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <input
                type="text"
                required
                placeholder={
                  fpRole === "student" ? "Enter USN (e.g. 1MJ23CS001)" : "Enter Staff ID"
                }
                value={fpIdentifier}
                onChange={(e) => setFpIdentifier(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  fontSize: 14,
                  marginBottom: 10,
                }}
              />

              {fpError && (
                <p style={{ color: "#dc2626", fontSize: 12, marginBottom: 8 }}>
                  {fpError}
                </p>
              )}

              <button
                type="submit"
                disabled={fpLoading}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 8,
                  border: "none",
                  background: "#0f172a",
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                {fpLoading ? "Verifying..." : "Authenticate with Fingerprint"}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
