import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { staff } from "@/db/schema";
import { getSession } from "@/lib/auth";
import PortalNav from "@/components/PortalNav";
import FingerprintSetupClient from "@/components/FingerprintSetupClient";

export default async function StaffFingerprintPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.userType !== "staff") redirect("/student");

  const db = getDb();
  const rows = await db
    .select({ fingerprintEnabled: staff.fingerprintEnabled })
    .from(staff)
    .where(eq(staff.staffId, user.userId))
    .limit(1);

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", color: "#0f172a" }}>
      <PortalNav user={user} />
      <main style={{ padding: "0 20px" }}>
        <FingerprintSetupClient
          enabled={rows[0]?.fingerprintEnabled ?? false}
          backHref="/staff"
        />
      </main>
    </div>
  );
}
