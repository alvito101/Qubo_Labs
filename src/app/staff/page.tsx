import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  attendanceSessions,
  classes,
  seminarHalls,
  subjects,
} from "@/db/schema";
import { getSession } from "@/lib/auth";
import {
  getAllClasses,
  getAllSubjects,
  getSeminarHalls,
} from "@/lib/queries";
import PortalNav from "@/components/PortalNav";
import StaffDashboardClient from "./StaffDashboardClient";

export default async function StaffDashboardPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.userType === "admin") redirect("/admin");
  if (user.userType !== "staff") redirect("/student");

  const db = getDb();

  const [classList, hallList, subjectList, sessions] = await Promise.all([
    getAllClasses(user.schoolId),
    getSeminarHalls(user.schoolId),
    getAllSubjects(user.schoolId),
    db
      .select({
        sessionId: attendanceSessions.sessionId,
        sessionName: attendanceSessions.sessionName,
        status: attendanceSessions.status,
        startTime: attendanceSessions.startTime,
        endTime: attendanceSessions.endTime,
        className: classes.className,
        section: classes.section,
        hallName: seminarHalls.hallName,
        subjectCode: subjects.subjectCode,
      })
      .from(attendanceSessions)
      .innerJoin(classes, eq(attendanceSessions.classId, classes.classId))
      .leftJoin(seminarHalls, eq(attendanceSessions.hallId, seminarHalls.hallId))
      .leftJoin(subjects, eq(attendanceSessions.subjectId, subjects.subjectId))
      .where(eq(attendanceSessions.staffId, user.userId))
      .orderBy(desc(attendanceSessions.startTime))
      .limit(20),
  ]);

  const activeSession = sessions.find((s) => s.status === "active") ?? null;
  const pastSessions = sessions.filter((s) => s.status === "ended");

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", color: "#0f172a" }}>
      <PortalNav user={user} />
      <main style={{ maxWidth: 1120, margin: "0 auto", padding: "28px 20px" }}>
        <StaffDashboardClient
          user={user}
          classes={classList}
          halls={hallList}
          subjects={subjectList}
          activeSession={
            activeSession
              ? {
                  ...activeSession,
                  startTime: activeSession.startTime.toISOString(),
                  endTime: activeSession.endTime
                    ? activeSession.endTime.toISOString()
                    : null,
                }
              : null
          }
          pastSessions={pastSessions.map((s) => ({
            ...s,
            startTime: s.startTime.toISOString(),
            endTime: s.endTime ? s.endTime.toISOString() : null,
          }))}
        />
      </main>
    </div>
  );
}
