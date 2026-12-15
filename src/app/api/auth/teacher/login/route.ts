import { NextResponse } from "next/server";
import { createSession, TEACHER_COOKIE } from "@/lib/auth";
import { getTeacherByEmail, verifyPassword } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    const teacher = await getTeacherByEmail(email);
    if (!teacher || !verifyPassword(password, teacher.password_hash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const token = await createSession("teacher", teacher.id);
    const res = NextResponse.json({
      teacher: { id: teacher.id, name: teacher.name, email: teacher.email },
    });
    res.cookies.set(TEACHER_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 14 * 86400,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Sign in failed." }, { status: 500 });
  }
}
