import { redirect } from "next/navigation";
import { getCurrentStudent } from "@/lib/auth";
import { StudentLoginClient } from "@/components/student-login-client";

export const dynamic = "force-dynamic";

export default async function StudentLoginPage() {
  const session = await getCurrentStudent();
  if (session) {
    redirect("/play");
  }
  return <StudentLoginClient />;
}
