import { NextResponse } from "next/server";
import { getCurrentTeacher } from "@/lib/auth";
import { deleteStudent, getClassById, getStudentById, updateStudent } from "@/lib/db";
import { HERO_AVATARS, SECRET_PICTURE_MAP } from "@/lib/secret-pictures";

type Ctx = { params: Promise<{ id: string; studentId: string }> };
const VALID_AVATARS = new Set<string>(HERO_AVATARS.map((h) => h.id));

export async function PATCH(req: Request, ctx: Ctx) {
  const teacher = await getCurrentTeacher();
  if (!teacher) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, studentId } = await ctx.params;
  const classroom = await getClassById(id);
  if (!classroom || classroom.teacher_id !== teacher.id) {
    return NextResponse.json({ error: "Class not found" }, { status: 404 });
  }

  const student = await getStudentById(studentId);
  if (!student || student.class_id !== id) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const updated = await updateStudent(studentId, {
      first_name: body.firstName ? String(body.firstName).slice(0, 30) : undefined,
      avatar: VALID_AVATARS.has(body.avatar) ? body.avatar : undefined,
      secret_picture_id: SECRET_PICTURE_MAP[body.secretPictureId]
        ? body.secretPictureId
        : undefined,
    });
    return NextResponse.json({ student: updated });
  } catch {
    return NextResponse.json({ error: "Could not update student" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const teacher = await getCurrentTeacher();
  if (!teacher) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, studentId } = await ctx.params;
  const classroom = await getClassById(id);
  if (!classroom || classroom.teacher_id !== teacher.id) {
    return NextResponse.json({ error: "Class not found" }, { status: 404 });
  }

  const student = await getStudentById(studentId);
  if (!student || student.class_id !== id) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }

  await deleteStudent(studentId);
  return NextResponse.json({ ok: true });
}
