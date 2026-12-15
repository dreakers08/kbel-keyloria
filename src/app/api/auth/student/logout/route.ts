import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { deleteSessionToken, STUDENT_COOKIE } from "@/lib/auth";

export async function POST() {
  const store = await cookies();
  const token = store.get(STUDENT_COOKIE)?.value;
  if (token) await deleteSessionToken(token);
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(STUDENT_COOKIE);
  return res;
}
