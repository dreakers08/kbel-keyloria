import { NextResponse } from "next/server";
import { getCurrentTeacher } from "@/lib/auth";
import { addStudent, getClassById } from "@/lib/db";
import { HERO_AVATARS, SECRET_PICTURE_MAP } from "@/lib/secret-pictures";

type Ctx = { params: Promise<{ id: string }> };

const VALID_AVATARS = new Set<string>(HERO_AVATARS.map((h) => h.id));

export async function POST(req: Request, ctx: Ctx) {
  const teacher = await getCurrentTeacher();
  if (!teacher) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const classroom = await getClassById(id);
  if (!classroom || classroom.teacher_id !== teacher.id) {
    return NextResponse.json({ error: "Class not found" }, { status: 404 });
  }

  try {
    const body = await req.json();

    if (Array.isArray(body.names)) {
      const created = [];
      for (const rawName of body.names) {
        const clean = String(rawName || "").trim().slice(0, 30);
        if (clean) {
          created.push(await addStudent(id, clean));
        }
      }
      if (!created.length) {
        return NextResponse.json({ error: "Enter at least one student name." }, { status: 400 });
      }
      return NextResponse.json({ students: created }, { status: 201 });
    }

    const firstName = String(body.firstName || "").trim().slice(0, 30);
    if (!firstName) {
      return NextResponse.json({ error: "Student first name is required." }, { status: 400 });
    }

    const avatar = VALID_AVATARS.has(body.avatar) ? body.avatar : undefined;
    const secretPictureId = SECRET_PICTURE_MAP[body.secretPictureId]
      ? body.secretPictureId
      : undefined;

    const student = await addStudent(id, firstName, avatar, secretPictureId);
    return NextResponse.json({ student }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not add student." }, { status: 500 });
  }
}
