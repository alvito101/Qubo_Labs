"use client";

import { useState } from "react";
import Link from "next/link";

export default function FingerprintSetupClient({
  enabled: initialEnabled,
  backHref,
}: {
  enabled: boolean;
  backHref: string;
}) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleEnable() {
    setError("");
    setStatus("");
    setLoading(true);
    try {
      const startRes = await fetch("/api/fingerprint/register-start", {
        method: "POST",
      });
      const startData = await startRes.json();
      if (!startData.success) {
        setError(startData.message || "Could not start registration.");
        setLoading(false);
        return;
      }

      const opts = startData.options;
      const challengeBytes = Uint8Array.from(
        opts.challenge.match(/.{1,2}/g).map((b: string) => parseInt(b, 16))
      );

      const cred = (await navigator.credentials.create({
        publicKey: {
          challenge: challengeBytes,
          rp: opts.rp,
          user: {
            id: Uint8Array.from(atob(opts.user.id), (c) => c.charCodeAt(0)),
            name: opts.user.name,
            displayName: opts.user.displayName,
          },
          pubKeyCredParams: opts.pubKeyCredParams,
          authenticatorSelection: opts.authenticatorSelection,
          timeout: opts.timeout,
          attestation: "none",
        },
      })) as PublicKeyCredential | null;

      if (!cred) {
        setError("Biometric registration was cancelled.");
        setLoading(false);
        return;
      }

      const credIdBase64 = btoa(
        String.fromCharCode(...new Uint8Array(cred.rawId))
      );

      const completeRes = await fetch("/api/fingerprint/register-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credentialId: credIdBase64,
          publicKey: "platform-webauthn",
        }),
      });
      const completeData = await completeRes.json();
      if (completeData.success) {
        setEnabled(true);
        setStatus("Fingerprint authentication enabled on this device.");
      } else {
        setError(completeData.message || "Failed to save credential.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "WebAuthn is not supported or was cancelled."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleDisable() {
    setError("");
    setStatus("");
    setLoading(true);
    try {
      const res = await fetch("/api/fingerprint/disable", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setEnabled(false);
        setStatus("Fingerprint authentication disabled.");
      } else {
        setError(data.message || "Could not disable fingerprint.");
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
        maxWidth: 540,
        margin: "40px auto",
        background: "#fff",
        borderRadius: 16,
        padding: 28,
        border: "1px solid #e2e8f0",
      }}
    >
      <Link
        href={backHref}
        style={{
          color: "#3b82f6",
          fontSize: 13,
          fontWeight: 600,
          textDecoration: "none",
        }}
      >
        ← Back to Dashboard
      </Link>

      <h1 style={{ fontSize: 22, fontWeight: 700, marginTop: 14, marginBottom: 8 }}>
        Fingerprint / Biometric Setup
      </h1>
      <p style={{ color: "#64748b", fontSize: 14, marginBottom: 20 }}>
        Enable platform biometric sign-in (Touch ID / Face ID / Windows Hello)
        for quick access on this browser. Requires HTTPS (or localhost).
      </p>

      <div
        style={{
          padding: 14,
          borderRadius: 10,
          background: enabled ? "#ecfdf5" : "#f8fafc",
          border: `1px solid ${enabled ? "#a7f3d0" : "#e2e8f0"}`,
          marginBottom: 20,
          fontSize: 14,
          fontWeight: 600,
          color: enabled ? "#047857" : "#475569",
        }}
      >
        Status: {enabled ? "Enabled" : "Not Enabled"}
      </div>

      {status && (
        <p style={{ color: "#047857", fontSize: 13, marginBottom: 12 }}>
          {status}
        </p>
      )}
      {error && (
        <p style={{ color: "#dc2626", fontSize: 13, marginBottom: 12 }}>
          {error}
        </p>
      )}

      <div style={{ display: "flex", gap: 12 }}>
        {!enabled ? (
          <button
            type="button"
            disabled={loading}
            onClick={handleEnable}
            style={{
              padding: "12px 20px",
              borderRadius: 10,
              border: "none",
              background: "#3b82f6",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {loading ? "Registering..." : "Enable Fingerprint"}
          </button>
        ) : (
          <button
            type="button"
            disabled={loading}
            onClick={handleDisable}
            style={{
              padding: "12px 20px",
              borderRadius: 10,
              border: "none",
              background: "#ef4444",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {loading ? "Disabling..." : "Disable Fingerprint"}
          </button>
        )}
      </div>
    </div>
  );
}
