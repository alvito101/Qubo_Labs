import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { seminarHalls } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { getSeatsForHall } from "@/lib/queries";
import PortalNav from "@/components/PortalNav";
import AuditoriumEditorClient from "./AuditoriumEditorClient";

export default async function AuditoriumEditorPage({
  params,
}: {
  params: Promise<{ hallId: string }>;
}) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.userType !== "admin") redirect("/");

  const { hallId: rawId } = await params;
  const hallId = Number(rawId);

  const db = getDb();
  const hallRows = await db
    .select()
    .from(seminarHalls)
    .where(
      and(
        eq(seminarHalls.hallId, hallId),
        eq(seminarHalls.schoolId, user.schoolId)
      )
    )
    .limit(1);

  const hall = hallRows[0];
  if (!hall) redirect("/admin");

  const seats = await getSeatsForHall(hallId);

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", color: "#0f172a" }}>
      <PortalNav user={user} />
      <main style={{ maxWidth: 1160, margin: "0 auto", padding: "28px 20px" }}>
        <AuditoriumEditorClient
          hall={hall}
          initialSeats={seats.filter((s) => s.rowNumber > 0)}
        />
      </main>
    </div>
  );
}
