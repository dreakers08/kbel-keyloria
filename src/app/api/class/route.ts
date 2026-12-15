import { NextResponse } from "next/server";
import { getCurrentStudent } from "@/lib/auth";
import { getClassByCode, getStudentsByClass, type ClassRow } from "@/lib/db";

function buildClassPayload(classroom: ClassRow) {
  const assigned = classroom.assigned_lesson ? JSON.parse(classroom.assigned_lesson) : null;
  const spellWords = classroom.class_spelling_words
    ? JSON.parse(classroom.class_spelling_words)
    : null;

  const lock: Record<string, number> = {
    math: classroom.allow_math ? 1 : 0,
    spell: classroom.allow_spell ? 1 : 0,
  };
  if (classroom.focus_mode) {
    lock.arc = 0;
    lock.shop = 0;
    lock.roam = 0;
    lock.fx = 0;
  }

  const assigns: Record<string, unknown> = {};
  if (assigned && typeof assigned.i === "number") {
    const sid = assigned.stream || "typing";
    assigns[sid] = {
      i: assigned.i,
      stream: sid,
      title: assigned.title || "",
      at: assigned.at || Date.now(),
    };
  }
  if (spellWords && Array.isArray(spellWords.words) && spellWords.words.length) {
    assigns.spell = {
      kind: "list",
      stream: "spell",
      title: spellWords.title || "Class word list",
      words: spellWords.words,
      at: spellWords.at || Date.now(),
    };
  }

  return {
    name: classroom.name,
    code: classroom.code,
    lock,
    assigns,
    spell: spellWords,
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action = body.a;
    const code = String(body.code || "").trim().toUpperCase();
    const classroom = code ? await getClassByCode(code) : undefined;

    if (!classroom) {
      return NextResponse.json({ error: "Class not found" }, { status: 404 });
    }

    if (action === "info" || action === "report" || action === "join") {
      return NextResponse.json(buildClassPayload(classroom));
    }

    if (action === "board") {
      const students = await getStudentsByClass(classroom.id);
      const session = await getCurrentStudent();
      const rows = students
        .filter((s) => s.avg_wpm > 0)
        .sort((a, b) => b.avg_wpm - a.avg_wpm)
        .map((s) => ({
          n: s.first_name,
          g: "race",
          wpm: s.avg_wpm,
          acc: s.avg_acc,
          me: session?.student.id === s.id,
        }));
      return NextResponse.json({
        name: classroom.name,
        rows,
        streams: { math: [], spell: [] },
      });
    }

    return NextResponse.json(buildClassPayload(classroom));
  } catch {
    return NextResponse.json({ error: "Class request failed" }, { status: 400 });
  }
}
