import { redirect } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { staff, students } from "@/db/schema";
import { getSession } from "@/lib/auth";
import {
  getAllClasses,
  getAllSubjects,
  getSchoolById,
  getSeminarHalls,
} from "@/lib/queries";
import PortalNav from "@/components/PortalNav";
import AdminDashboardClient from "./AdminDashboardClient";

export default async function AdminDashboardPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.userType === "staff") redirect("/staff");
  if (user.userType === "student") redirect("/student");

  const db = getDb();
  const [school, classList, hallList, subjectList, teacherList, studentList] =
    await Promise.all([
      getSchoolById(user.schoolId),
      getAllClasses(user.schoolId),
      getSeminarHalls(user.schoolId),
      getAllSubjects(user.schoolId),
      db
        .select({
          staffId: staff.staffId,
          staffNumber: staff.staffNumber,
          staffName: staff.staffName,
          department: staff.department,
          email: staff.email,
        })
        .from(staff)
        .where(eq(staff.schoolId, user.schoolId))
        .orderBy(asc(staff.staffName)),
      db
        .select({
          studentId: students.studentId,
          usnNumber: students.usnNumber,
          studentName: students.studentName,
          email: students.email,
        })
        .from(students)
        .where(eq(students.schoolId, user.schoolId))
        .orderBy(asc(students.usnNumber)),
    ]);

  if (!school) redirect("/login");

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", color: "#0f172a" }}>
      <PortalNav user={user} />
      <main style={{ maxWidth: 1160, margin: "0 auto", padding: "28px 20px" }}>
        <AdminDashboardClient
          school={school}
          initialClasses={classList}
          initialHalls={hallList}
          initialSubjects={subjectList}
          teachers={teacherList}
          students={studentList}
        />
      </main>
    </div>
  );
}
