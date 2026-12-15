import { redirect } from "next/navigation";
import { getCurrentStudent } from "@/lib/auth";
import { PlayShellClient } from "@/components/play-shell-client";

export const dynamic = "force-dynamic";

export default async function PlayPage() {
  const session = await getCurrentStudent();
  if (!session) {
    redirect("/login");
  }

  return (
    <PlayShellClient
      student={{
        id: session.student.id,
        firstName: session.student.first_name,
        avatar: session.student.avatar,
        secretPictureId: session.student.secret_picture_id,
      }}
      classroom={{
        name: session.classroom.name,
        code: session.classroom.code,
        focusMode: !!session.classroom.focus_mode,
      }}
    />
  );
}
