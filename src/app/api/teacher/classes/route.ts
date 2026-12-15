import { NextResponse } from "next/server";
import { getCurrentTeacher } from "@/lib/auth";
import { createClass, getClassesByTeacher } from "@/lib/db";

export async function GET() {
  const teacher = await getCurrentTeacher();
  if (!teacher) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const classes = await getClassesByTeacher(teacher.id);
  return NextResponse.json({ classes });
}

export async function POST(req: Request) {
  const teacher = await getCurrentTeacher();
  if (!teacher) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const gradeLevel = String(body.gradeLevel || "Grade 3").trim();
    const customCode = body.customCode ? String(body.customCode) : undefined;

    if (name.length < 2) {
      return NextResponse.json({ error: "Class name must be at least 2 characters." }, { status: 400 });
    }

    const created = await createClass(teacher.id, name, gradeLevel, customCode);
    return NextResponse.json({ classroom: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create class." }, { status: 500 });
  }
}
