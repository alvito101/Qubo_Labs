import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { seminarSeats } from "@/db/schema";
import { getSession } from "@/lib/auth";
import {
  getActiveSession,
  getSessionDetails,
  getStudentAttendanceRecord,
} from "@/lib/queries";
import PortalNav from "@/components/PortalNav";
import VerifyCodeClient from "./VerifyCodeClient";

export default async function VerifyCodePage() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.userType !== "student") redirect("/staff");
  if (!user.classId) redirect("/student");

  const activeSession = await getActiveSession(user.classId);
  if (!activeSession) redirect("/student");

  const record = await getStudentAttendanceRecord(
    activeSession.sessionId,
    user.userId
  );
  if (!record) redirect("/student/scan-qr");

  const db = getDb();
  const seatRow = (
    await db
      .select()
      .from(seminarSeats)
      .where(eq(seminarSeats.seatId, record.seatId))
      .limit(1)
  )[0];

  const details = await getSessionDetails(activeSession.sessionId);

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", color: "#0f172a" }}>
      <PortalNav user={user} />
      <main style={{ maxWidth: 560, margin: "0 auto", padding: "28px 20px" }}>
        <VerifyCodeClient
          sessionId={activeSession.sessionId}
          sessionTitle={details?.subjectName || activeSession.sessionName}
          seatNumber={seatRow?.seatNumber || "-"}
          verificationCode={record.verificationCode}
          initialStatus={record.status}
          initialNoNeighbours={record.noNeighbours}
        />
      </main>
    </div>
  );
}
