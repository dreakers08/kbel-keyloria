import { notFound, redirect } from "next/navigation";
import { getCurrentTeacher } from "@/lib/auth";
import { getClassById, getStudentsByClass } from "@/lib/db";
import { ClassDetailClient } from "@/components/class-detail-client";

export const dynamic = "force-dynamic";

export default async function TeacherClassDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const teacher = await getCurrentTeacher();
  if (!teacher) {
    redirect("/teacher/login");
  }

  const { id } = await params;
  const classroom = await getClassById(id);
  if (!classroom || classroom.teacher_id !== teacher.id) {
    notFound();
  }

  const students = await getStudentsByClass(classroom.id);

  return <ClassDetailClient initialClass={classroom} initialStudents={students} />;
}
