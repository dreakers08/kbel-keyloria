import "./landing.css";
import { getCurrentStudent, getCurrentTeacher } from "@/lib/auth";
import { LandingClient } from "@/components/landing-client";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [studentSession, teacher] = await Promise.all([
    getCurrentStudent(),
    getCurrentTeacher(),
  ]);

  return (
    <LandingClient
      isStudentSignedIn={!!studentSession}
      isTeacherSignedIn={!!teacher}
    />
  );
}
