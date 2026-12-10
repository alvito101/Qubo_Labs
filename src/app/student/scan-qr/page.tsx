import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import {
  getActiveSession,
  getSessionDetails,
  hasMarkedAttendance,
} from "@/lib/queries";
import PortalNav from "@/components/PortalNav";
import ScanQrClient from "./ScanQrClient";

export default async function ScanQrPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.userType !== "student") redirect("/staff");
  if (!user.classId) redirect("/student");

  const activeSession = await getActiveSession(user.classId);
  if (!activeSession) redirect("/student");

  if (await hasMarkedAttendance(activeSession.sessionId, user.userId)) {
    redirect("/student/verify-code");
  }

  const details = await getSessionDetails(activeSession.sessionId);

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", color: "#0f172a" }}>
      <PortalNav user={user} />
      <main style={{ maxWidth: 640, margin: "0 auto", padding: "28px 20px" }}>
        <ScanQrClient
          sessionId={activeSession.sessionId}
          sessionTitle={details?.subjectName || activeSession.sessionName}
          hallName={details?.hallName || "Seminar Hall"}
          roomNumber={details?.roomNumber || "-"}
        />
      </main>
    </div>
  );
}
