import { NextResponse } from "next/server";

declare global {
  var __keyloriaChallenges: Map<string, unknown> | undefined;
}

const challenges = globalThis.__keyloriaChallenges ?? new Map<string, unknown>();
globalThis.__keyloriaChallenges = challenges;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "";
  const data = challenges.get(id);
  if (!data) return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const id = Math.random().toString(36).slice(2, 8).toUpperCase();
    challenges.set(id, body);
    return NextResponse.json({ id });
  } catch {
    return NextResponse.json({ error: "Could not save challenge" }, { status: 400 });
  }
}
