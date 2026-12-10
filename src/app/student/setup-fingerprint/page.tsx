import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { students } from "@/db/schema";
import { getSession } from "@/lib/auth";
import PortalNav from "@/components/PortalNav";
import FingerprintSetupClient from "@/components/FingerprintSetupClient";

export default async function StudentFingerprintPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.userType !== "student") redirect("/staff");

  const db = getDb();
  const rows = await db
    .select({ fingerprintEnabled: students.fingerprintEnabled })
    .from(students)
    .where(eq(students.studentId, user.userId))
    .limit(1);

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", color: "#0f172a" }}>
      <PortalNav user={user} />
      <main style={{ padding: "0 20px" }}>
        <FingerprintSetupClient
          enabled={rows[0]?.fingerprintEnabled ?? false}
          backHref="/student"
        />
      </main>
    </div>
  );
}
