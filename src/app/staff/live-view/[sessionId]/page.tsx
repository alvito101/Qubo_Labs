import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getSeatsForHall, getSessionDetails } from "@/lib/queries";
import PortalNav from "@/components/PortalNav";
import LiveViewClient from "./LiveViewClient";

export default async function LiveViewPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.userType !== "staff") redirect("/student");

  const { sessionId: rawId } = await params;
  const sessionId = Number(rawId);
  const session = await getSessionDetails(sessionId);

  if (!session || session.staffId !== user.userId) {
    redirect("/staff");
  }

  const seats = await getSeatsForHall(session.hallId);

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", color: "#0f172a" }}>
      <PortalNav user={user} />
      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 20px" }}>
        <LiveViewClient
          sessionId={session.sessionId}
          sessionName={session.sessionName}
          className={`${session.className} ${session.section || ""}`.trim()}
          hallName={session.hallName || "Seminar Hall"}
          roomNumber={session.roomNumber || "-"}
          status={session.status}
          seats={seats.filter((s) => s.rowNumber > 0)}
        />
      </main>
    </div>
  );
}
