import { NextResponse } from "next/server";
import { getClassByCode, getStudentsByClass } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = String(searchParams.get("code") || "").trim().toUpperCase();

  if (!code) {
    return NextResponse.json({ error: "Please enter your class code." }, { status: 400 });
  }

  const classroom = await getClassByCode(code);
  if (!classroom) {
    return NextResponse.json({ error: `Class "${code}" was not found. Check with your teacher!` }, { status: 404 });
  }

  const students = (await getStudentsByClass(classroom.id)).map((s) => ({
    id: s.id,
    firstName: s.first_name,
    avatar: s.avatar,
  }));

  return NextResponse.json({
    classId: classroom.id,
    className: classroom.name,
    classCode: classroom.code,
    gradeLevel: classroom.grade_level,
    students,
  });
}
