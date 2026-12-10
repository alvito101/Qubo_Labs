import { redirect } from "next/navigation";
import { getPendingGoogleCookie, getSession } from "@/lib/auth";
import { getAllClasses, getAllSchools } from "@/lib/queries";
import CompleteProfileClient from "./CompleteProfileClient";

export default async function CompleteLoginPage() {
  const session = await getSession();
  if (session) {
    if (session.userType === "admin") redirect("/admin");
    redirect(session.userType === "staff" ? "/staff" : "/student");
  }

  const pending = await getPendingGoogleCookie();
  if (!pending) {
    redirect("/login");
  }

  const [schoolList, classList] = await Promise.all([
    getAllSchools(),
    getAllClasses(),
  ]);

  return (
    <CompleteProfileClient
      pending={pending}
      schools={schoolList}
      classes={classList}
    />
  );
}
