import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import LoginClient from "./LoginClient";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getSession();
  if (session) {
    if (session.userType === "admin") redirect("/admin");
    redirect(session.userType === "staff" ? "/staff" : "/student");
  }

  const params = await searchParams;

  return <LoginClient error={params.error} />;
}
