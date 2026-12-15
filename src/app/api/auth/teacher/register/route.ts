import { NextResponse } from "next/server";
import { createSession, TEACHER_COOKIE } from "@/lib/auth";
import { createTeacher, getTeacherByEmail } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (name.length < 2) {
      return NextResponse.json({ error: "Please enter your name (at least 2 characters)." }, { status: 400 });
    }
    if (!email.includes("@") || email.length < 5) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }
    if (await getTeacherByEmail(email)) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const teacher = await createTeacher(name, email, password);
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
    return NextResponse.json({ error: "Could not register account." }, { status: 500 });
  }
}
