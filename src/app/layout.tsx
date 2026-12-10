import type { Metadata } from "next";
import "./qubo.css";

export const metadata: Metadata = {
  title: "Qubo Labs",
  description:
    "Seat-based QR scanning, peer verification, and real-time attendance analytics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily:
            "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        }}
      >
        {children}
      </body>
    </html>
  );
}
