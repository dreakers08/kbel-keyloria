import crypto from "node:crypto";
import { cookies } from "next/headers";
import {
  deleteSessionRow,
  getClassById,
  getSessionRow,
  getStudentById,
  getTeacherById,
  insertSessionRow,
  type ClassRow,
  type StudentRow,
  type TeacherRow,
} from "./db";

export const TEACHER_COOKIE = "kl_teacher_session";
export const STUDENT_COOKIE = "kl_student_session";
const SESSION_DAYS = 14;

export async function createSession(
  role: "teacher" | "student",
  userId: string,
): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000).toISOString();
  await insertSessionRow(token, role, userId, expiresAt);
  return token;
}

export async function deleteSessionToken(token: string): Promise<void> {
  await deleteSessionRow(token);
}

async function getSessionUser(
  role: "teacher" | "student",
  token: string | undefined,
): Promise<string | null> {
  if (!token) return null;
  const row = await getSessionRow(token, role);
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await deleteSessionToken(token);
    return null;
  }
  return row.user_id;
}

export async function getCurrentTeacher(): Promise<TeacherRow | null> {
  const store = await cookies();
  const token = store.get(TEACHER_COOKIE)?.value;
  const userId = await getSessionUser("teacher", token);
  if (!userId) return null;
  return (await getTeacherById(userId)) ?? null;
}

export async function getCurrentStudent(): Promise<{
  student: StudentRow;
  classroom: ClassRow;
} | null> {
  const store = await cookies();
  const token = store.get(STUDENT_COOKIE)?.value;
  const userId = await getSessionUser("student", token);
  if (!userId) return null;
  const student = await getStudentById(userId);
  if (!student) return null;
  const classroom = await getClassById(student.class_id);
  if (!classroom) return null;
  return { student, classroom };
}
