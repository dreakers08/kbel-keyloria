import { NextResponse } from "next/server";
import { createSession, STUDENT_COOKIE } from "@/lib/auth";
import { getClassByCode, getStudentById } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const classCode = String(body.classCode || "").trim().toUpperCase();
    const studentId = String(body.studentId || "").trim();
    const secretPictureId = String(body.secretPictureId || "").trim();

    if (!classCode || !studentId || !secretPictureId) {
      return NextResponse.json({ error: "Missing login details." }, { status: 400 });
    }

    const classroom = await getClassByCode(classCode);
    if (!classroom) {
      return NextResponse.json({ error: "Class code not found." }, { status: 404 });
    }

    const student = await getStudentById(studentId);
    if (!student || student.class_id !== classroom.id) {
      return NextResponse.json({ error: "Student not found in this class." }, { status: 404 });
    }

    if (student.secret_picture_id !== secretPictureId) {
      return NextResponse.json(
        { error: "Oops! That is not your secret picture. Try again!" },
        { status: 401 },
      );
    }

    const token = await createSession("student", student.id);
    const res = NextResponse.json({
      student: {
        id: student.id,
        firstName: student.first_name,
        avatar: student.avatar,
        className: classroom.name,
        classCode: classroom.code,
      },
    });
    res.cookies.set(STUDENT_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 14 * 86400,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Could not sign in." }, { status: 500 });
  }
}
