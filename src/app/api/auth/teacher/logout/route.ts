import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { deleteSessionToken, TEACHER_COOKIE } from "@/lib/auth";

export async function POST() {
  const store = await cookies();
  const token = store.get(TEACHER_COOKIE)?.value;
  if (token) await deleteSessionToken(token);
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(TEACHER_COOKIE);
  return res;
}
