import { redirect } from "next/navigation";
import { getCurrentTeacher } from "@/lib/auth";
import { getClassesByTeacher } from "@/lib/db";
import { TeacherDashboardClient } from "@/components/teacher-dashboard-client";

export const dynamic = "force-dynamic";

export default async function TeacherPage() {
  const teacher = await getCurrentTeacher();
  if (!teacher) {
    redirect("/teacher/login");
  }

  const classes = await getClassesByTeacher(teacher.id);

  return (
    <TeacherDashboardClient
      teacher={{ id: teacher.id, name: teacher.name, email: teacher.email }}
      initialClasses={classes}
    />
  );
}
