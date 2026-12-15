import { NextResponse } from "next/server";
import { getCurrentTeacher } from "@/lib/auth";
import { deleteClass, getClassById, getStudentsByClass, updateClassSettings } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const teacher = await getCurrentTeacher();
  if (!teacher) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const classroom = await getClassById(id);
  if (!classroom || classroom.teacher_id !== teacher.id) {
    return NextResponse.json({ error: "Class not found" }, { status: 404 });
  }

  const students = await getStudentsByClass(classroom.id);
  return NextResponse.json({ classroom, students });
}

export async function PATCH(req: Request, ctx: Ctx) {
  const teacher = await getCurrentTeacher();
  if (!teacher) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const classroom = await getClassById(id);
  if (!classroom || classroom.teacher_id !== teacher.id) {
    return NextResponse.json({ error: "Class not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const updated = await updateClassSettings(id, {
      name: body.name,
      grade_level: body.gradeLevel,
      focus_mode: body.focusMode,
      allow_math: body.allowMath,
      allow_spell: body.allowSpell,
      assigned_lesson:
        body.assignedLesson !== undefined
          ? body.assignedLesson === null
            ? null
            : JSON.stringify(body.assignedLesson)
          : undefined,
      class_spelling_words:
        body.classSpellingWords !== undefined
          ? body.classSpellingWords === null
            ? null
            : JSON.stringify(body.classSpellingWords)
          : undefined,
    });
    return NextResponse.json({ classroom: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update class" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const teacher = await getCurrentTeacher();
  if (!teacher) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const classroom = await getClassById(id);
  if (!classroom || classroom.teacher_id !== teacher.id) {
    return NextResponse.json({ error: "Class not found" }, { status: 404 });
  }

  await deleteClass(id);
  return NextResponse.json({ ok: true });
}
