import { NextResponse } from "next/server";
import { getCurrentStudent } from "@/lib/auth";
import { getStudentSave, upsertStudentSave } from "@/lib/db";
import { computeStudentProgress } from "@/lib/progress";

function computeSummaryFromSave(saveObj: Record<string, unknown>) {
  const xp = Number(saveObj.xp) || 0;
  const gems = Number(saveObj.gems) || 0;
  const timeSecs = Number(saveObj.time) || 0;
  const currentStream = typeof saveObj.stream === "string" ? saveObj.stream : "typing";

  const progress = computeStudentProgress(JSON.stringify(saveObj), null, null);
  const lessonsDone = progress.totalLessonsCompleted;

  const hist = Array.isArray(saveObj.hist)
    ? (saveObj.hist as Array<{ w?: number; a?: number }>).slice(-12)
    : [];
  const avgWpm = hist.length
    ? Math.round(hist.reduce((acc, item) => acc + (Number(item.w) || 0), 0) / hist.length)
    : 0;
  const avgAcc = hist.length
    ? Math.round(hist.reduce((acc, item) => acc + (Number(item.a) || 0), 0) / hist.length)
    : 0;

  return {
    xp,
    gems,
    lessons_done: lessonsDone,
    avg_wpm: avgWpm,
    avg_acc: avgAcc,
    minutes_played: Math.round(timeSecs / 60),
    current_stream: currentStream,
  };
}

export async function GET() {
  const session = await getCurrentStudent();
  if (!session) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const saveRow = await getStudentSave(session.student.id);
  return NextResponse.json({
    student: {
      id: session.student.id,
      firstName: session.student.first_name,
      avatar: session.student.avatar,
    },
    classroom: {
      id: session.classroom.id,
      name: session.classroom.name,
      code: session.classroom.code,
      focusMode: !!session.classroom.focus_mode,
      allowMath: !!session.classroom.allow_math,
      allowSpell: !!session.classroom.allow_spell,
      assignedLesson: session.classroom.assigned_lesson
        ? JSON.parse(session.classroom.assigned_lesson)
        : null,
      classSpellingWords: session.classroom.class_spelling_words
        ? JSON.parse(session.classroom.class_spelling_words)
        : null,
    },
    save: saveRow ? JSON.parse(saveRow.save_json) : null,
  });
}

export async function POST(req: Request) {
  const session = await getCurrentStudent();
  if (!session) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const saveObj = body.save;
    if (!saveObj || typeof saveObj !== "object") {
      return NextResponse.json({ error: "Invalid save payload" }, { status: 400 });
    }
    saveObj.name = session.student.first_name;
    const summary = computeSummaryFromSave(saveObj as Record<string, unknown>);
    await upsertStudentSave(session.student.id, {
      save_json: JSON.stringify(saveObj),
      ...summary,
    });
    return NextResponse.json({ ok: true, summary });
  } catch {
    return NextResponse.json({ error: "Failed to save progress" }, { status: 500 });
  }
}
