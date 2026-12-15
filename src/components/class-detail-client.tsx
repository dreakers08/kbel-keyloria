"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  CircleDashed,
  Clock,
  Eye,
  EyeOff,
  Printer,
  RefreshCw,
  Shuffle,
  Star,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SecretPictureIcon } from "@/components/secret-picture-icon";
import type { ClassRow, StudentWithStats } from "@/lib/db";
import { CORE_LESSON_TITLES } from "@/lib/progress";
import {
  HERO_AVATARS,
  SECRET_PICTURES,
  SECRET_PICTURE_MAP,
  randomSecretPictureId,
} from "@/lib/secret-pictures";

const TYPING_LESSONS = CORE_LESSON_TITLES.map((title, idx) => `Lesson ${idx + 1}: ${title}`);

type StatusFilter = "all" | "done" | "in_progress" | "not_started";
type SubjectTab = "typing" | "math" | "spell";

function formatAgo(iso: string | null) {
  if (!iso) return "Never";
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 2) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`;
  return `${Math.round(mins / 1440)}d ago`;
}

function getEffectiveStatus(s: StudentWithStats, hasAssignedLesson: boolean): "done" | "in_progress" | "not_started" {
  if (hasAssignedLesson) {
    const st = s.progress.assignment.state;
    if (st === "done") return "done";
    if (st === "in_progress") return "in_progress";
    return "not_started";
  }
  if (s.progress.totalLessonsCompleted > 0) return "done";
  if (s.progress.totalStagesDone > 0 || s.lessons_done > 0 || s.xp > 0) return "in_progress";
  return "not_started";
}

export function ClassDetailClient({
  initialClass,
  initialStudents,
}: {
  initialClass: ClassRow;
  initialStudents: StudentWithStats[];
}) {
  const [classroom, setClassroom] = useState<ClassRow>(initialClass);
  const [students, setStudents] = useState<StudentWithStats[]>(initialStudents);
  const [showPictures, setShowPictures] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  // Student progress detail modal
  const [selectedProgressStudentId, setSelectedProgressStudentId] = useState<string | null>(null);
  const [progressSubject, setProgressSubject] = useState<SubjectTab>("typing");

  // Add student form
  const [addMode, setAddMode] = useState<"single" | "bulk">("single");
  const [firstName, setFirstName] = useState("");
  const [avatar, setAvatar] = useState<string>("pop");
  const [secretPictureId, setSecretPictureId] = useState<string>("star");
  const [bulkText, setBulkText] = useState("");
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState("");

  // Edit student Secret Picture modal
  const [editingStudent, setEditingStudent] = useState<StudentWithStats | null>(null);

  // Class controls
  const parsedAssign = useMemo(() => {
    try {
      return classroom.assigned_lesson ? JSON.parse(classroom.assigned_lesson) : null;
    } catch {
      return null;
    }
  }, [classroom.assigned_lesson]);

  const parsedSpell = useMemo(() => {
    try {
      return classroom.class_spelling_words ? JSON.parse(classroom.class_spelling_words) : null;
    } catch {
      return null;
    }
  }, [classroom.class_spelling_words]);

  const [assignStream, setAssignStream] = useState<string>(parsedAssign?.stream || "typing");
  const [assignIndex, setAssignIndex] = useState<number>(parsedAssign?.i ?? 0);
  const [spellTitle, setSpellTitle] = useState<string>(parsedSpell?.title || "Weekly Words");
  const [spellWords, setSpellWords] = useState<string>(
    Array.isArray(parsedSpell?.words) ? parsedSpell.words.join("\n") : "",
  );

  const hasAssignedLesson = Boolean(parsedAssign && typeof parsedAssign.i === "number");
  const hasSpellingList = Boolean(parsedSpell && Array.isArray(parsedSpell.words) && parsedSpell.words.length > 0);

  const refreshData = useCallback(async () => {
    const res = await fetch(`/api/teacher/classes/${classroom.id}`, { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setClassroom(data.classroom);
    setStudents(data.students);
  }, [classroom.id]);

  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden) refreshData();
    }, 10000);
    return () => clearInterval(id);
  }, [refreshData]);

  // Summary counts
  const counts = useMemo(() => {
    let done = 0;
    let inProgress = 0;
    let notStarted = 0;
    let spellDone = 0;
    for (const s of students) {
      const eff = getEffectiveStatus(s, hasAssignedLesson);
      if (eff === "done") done++;
      else if (eff === "in_progress") inProgress++;
      else notStarted++;
      if (s.progress.spellingList.state === "done") spellDone++;
    }
    return { total: students.length, done, inProgress, notStarted, spellDone };
  }, [students, hasAssignedLesson]);

  const filteredStudents = useMemo(() => {
    if (statusFilter === "all") return students;
    return students.filter((s) => getEffectiveStatus(s, hasAssignedLesson) === statusFilter);
  }, [students, statusFilter, hasAssignedLesson]);

  const progressStudent = useMemo(
    () => students.find((s) => s.id === selectedProgressStudentId) ?? null,
    [students, selectedProgressStudentId],
  );

  const handleAddSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) return;
    setAdding(true);
    setFeedback("");
    try {
      const res = await fetch(`/api/teacher/classes/${classroom.id}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, avatar, secretPictureId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Could not add student.");
        return;
      }
      setFirstName("");
      setSecretPictureId(randomSecretPictureId());
      setFeedback(
        `Added ${data.student.first_name} with Secret Picture "${SECRET_PICTURE_MAP[data.student.secret_picture_id]?.label}"!`,
      );
      await refreshData();
    } finally {
      setAdding(false);
    }
  };

  const handleBulkAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const names = bulkText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!names.length) return;
    setAdding(true);
    setFeedback("");
    try {
      const res = await fetch(`/api/teacher/classes/${classroom.id}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ names }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Could not add students.");
        return;
      }
      setBulkText("");
      setFeedback(`Added ${data.students.length} students with auto-assigned Secret Pictures!`);
      await refreshData();
    } finally {
      setAdding(false);
    }
  };

  const handleChangePicture = async (studentId: string, newPicId: string) => {
    const res = await fetch(`/api/teacher/classes/${classroom.id}/students/${studentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secretPictureId: newPicId }),
    });
    if (res.ok) {
      setEditingStudent(null);
      await refreshData();
    }
  };

  const handleRemoveStudent = async (studentId: string, name: string) => {
    if (!confirm(`Remove ${name} from ${classroom.name}? This deletes their saved progress.`)) return;
    const res = await fetch(`/api/teacher/classes/${classroom.id}/students/${studentId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setStudents((prev) => prev.filter((s) => s.id !== studentId));
    }
  };

  const patchClass = async (payload: Record<string, unknown>, msg?: string) => {
    const res = await fetch(`/api/teacher/classes/${classroom.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      setClassroom(data.classroom);
      if (msg) setFeedback(msg);
      await refreshData();
    }
  };

  const saveAssignment = () => {
    patchClass(
      {
        assignedLesson: {
          stream: assignStream,
          i: assignIndex,
          title: TYPING_LESSONS[assignIndex] || `Lesson ${assignIndex + 1}`,
          at: Date.now(),
        },
      },
      "Assigned lesson updated! Completion tracking is now active for this lesson.",
    );
  };

  const saveSpellingList = () => {
    const words = spellWords
      .split(/[\n,]+/)
      .map((w) => w.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 40);
    patchClass(
      {
        classSpellingWords: words.length
          ? { title: spellTitle.trim() || "Class word list", words, at: Date.now() }
          : null,
      },
      words.length ? `Sent ${words.length} spelling words to the class!` : "Cleared class spelling list.",
    );
  };

  const avatarImg = (id: string) =>
    HERO_AVATARS.find((h) => h.id === id)?.img || "/site/img/hero_pop.png";

  const completionPct = counts.total > 0 ? Math.round((counts.done / counts.total) * 100) : 0;

  return (
    <div className="relative min-h-screen px-4 py-8">
      <div className="pixel-stars no-print" aria-hidden="true" />

      <div className="no-print relative z-10 mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-4 border-border pb-4">
          <div className="space-y-1">
            <Link href="/teacher" className="inline-flex items-center gap-2 text-xl text-accent hover:underline">
              <ArrowLeft className="h-4 w-4" />
              All Classes
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-pixel-title text-lg text-primary sm:text-xl">{classroom.name}</h1>
              <Badge variant="default" className="font-pixel-title text-xs px-3 py-1">
                CODE: {classroom.code}
              </Badge>
              <Badge variant="secondary">{classroom.grade_level}</Badge>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowPictures((v) => !v)}>
              {showPictures ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showPictures ? "Hide Pictures" : "Show Pictures"}
            </Button>
            <Button variant="teal" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Print Login Cards
            </Button>
            <Button variant="secondary" size="sm" onClick={refreshData}>
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>

        {feedback && (
          <div className="border-3 border-accent bg-accent/15 px-4 py-2.5 text-xl text-accent">
            {feedback}
          </div>
        )}

        {/* Completion Tracker Overview */}
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Student Progress &amp; Completion Tracker
                </CardTitle>
                <CardDescription className="mt-1">
                  {hasAssignedLesson ? (
                    <>
                      Tracking assigned task:{" "}
                      <b className="text-primary">
                        {String(parsedAssign.stream || "typing").toUpperCase()} ·{" "}
                        {parsedAssign.title || `Lesson ${Number(parsedAssign.i) + 1}`}
                      </b>
                    </>
                  ) : (
                    <>
                      Showing overall lesson completion. Assign a specific lesson below to track who has
                      finished it.
                    </>
                  )}
                </CardDescription>
              </div>
              {hasSpellingList && (
                <Badge variant="teal" className="text-lg px-3 py-1">
                  Spelling List ({parsedSpell.title}): {counts.spellDone}/{counts.total} Done
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Overall Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xl">
                <span className="text-muted-foreground">
                  {hasAssignedLesson ? "Class Assignment Completion" : "Students with Completed Lessons"}
                </span>
                <span className="font-pixel-title text-sm text-[#6edc8c]">
                  {counts.done}/{counts.total} ({completionPct}%)
                </span>
              </div>
              <div className="h-5 w-full border-3 border-border bg-[#1b1626] p-0.5">
                <div
                  className="h-full bg-[#6edc8c] transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>

            {/* Filterable Status KPI Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`border-3 p-3 text-left transition cursor-pointer ${
                  statusFilter === "all"
                    ? "border-accent bg-secondary"
                    : "border-border bg-[#1b1626] hover:border-accent/60"
                }`}
              >
                <div className="flex items-center justify-between text-muted-foreground text-lg">
                  <span>All Students</span>
                  <Users className="h-4 w-4" />
                </div>
                <div className="mt-1 font-pixel-title text-xl text-foreground">{counts.total}</div>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter("done")}
                className={`border-3 p-3 text-left transition cursor-pointer ${
                  statusFilter === "done"
                    ? "border-[#6edc8c] bg-[#6edc8c]/15"
                    : "border-border bg-[#1b1626] hover:border-[#6edc8c]/60"
                }`}
              >
                <div className="flex items-center justify-between text-[#6edc8c] text-lg">
                  <span>Completed</span>
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div className="mt-1 font-pixel-title text-xl text-[#6edc8c]">{counts.done}</div>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter("in_progress")}
                className={`border-3 p-3 text-left transition cursor-pointer ${
                  statusFilter === "in_progress"
                    ? "border-primary bg-primary/15"
                    : "border-border bg-[#1b1626] hover:border-primary/60"
                }`}
              >
                <div className="flex items-center justify-between text-primary text-lg">
                  <span>In Progress</span>
                  <Clock className="h-4 w-4" />
                </div>
                <div className="mt-1 font-pixel-title text-xl text-primary">{counts.inProgress}</div>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter("not_started")}
                className={`border-3 p-3 text-left transition cursor-pointer ${
                  statusFilter === "not_started"
                    ? "border-destructive bg-destructive/15"
                    : "border-border bg-[#1b1626] hover:border-destructive/60"
                }`}
              >
                <div className="flex items-center justify-between text-destructive text-lg">
                  <span>Not Started</span>
                  <CircleDashed className="h-4 w-4" />
                </div>
                <div className="mt-1 font-pixel-title text-xl text-destructive">{counts.notStarted}</div>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Roster & Live Progress Table */}
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>
                  Student Roster &amp; Live Progress ({filteredStudents.length}
                  {statusFilter !== "all" ? ` of ${students.length}` : ""})
                </CardTitle>
                <CardDescription>
                  Click any student&apos;s name or <b>Details</b> to see every lesson they completed, started, or
                  haven&apos;t done yet. Auto-refreshes every 10s.
                </CardDescription>
              </div>
              {statusFilter !== "all" && (
                <Button type="button" variant="outline" size="sm" onClick={() => setStatusFilter("all")}>
                  Show All Students
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {filteredStudents.length === 0 ? (
              <p className="py-8 text-center text-2xl text-muted-foreground">
                {students.length === 0
                  ? "No students in this class yet. Add your first student below!"
                  : "No students match this completion filter."}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xl">
                  <thead>
                    <tr className="border-b-3 border-border text-accent">
                      <th className="py-2.5 pr-3">Student</th>
                      <th className="py-2.5 px-3">
                        {hasAssignedLesson ? "Assigned Task Status" : "Overall Status"}
                      </th>
                      <th className="py-2.5 px-3">Secret Picture</th>
                      <th className="py-2.5 px-3">Subjects (Stars)</th>
                      <th className="py-2.5 px-3">WPM / Acc</th>
                      <th className="py-2.5 px-3">Last Active</th>
                      <th className="py-2.5 pl-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((s) => {
                      const pic = SECRET_PICTURE_MAP[s.secret_picture_id];
                      const asg = s.progress.assignment;
                      const eff = getEffectiveStatus(s, hasAssignedLesson);
                      const pct = hasAssignedLesson
                        ? Math.round((asg.stagesDone / asg.stagesTotal) * 100)
                        : 0;

                      return (
                        <tr key={s.id} className="border-b border-border/60 hover:bg-secondary/30">
                          <td className="py-3 pr-3">
                            <button
                              type="button"
                              onClick={() => {
                                setProgressSubject("typing");
                                setSelectedProgressStudentId(s.id);
                              }}
                              className="flex items-center gap-3 text-left hover:text-primary cursor-pointer"
                            >
                              <img src={avatarImg(s.avatar)} alt="" className="h-10 w-10 object-contain" />
                              <div>
                                <div className="text-2xl leading-tight underline decoration-border underline-offset-4">
                                  {s.first_name}
                                </div>
                                <div className="text-base text-muted-foreground">
                                  {s.xp} XP · {s.minutes_played}m
                                </div>
                              </div>
                            </button>
                          </td>

                          <td className="py-3 px-3 min-w-[190px]">
                            {eff === "done" ? (
                              <div className="space-y-1">
                                <Badge variant="green" className="gap-1">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  {hasAssignedLesson ? "Completed" : `${s.progress.totalLessonsCompleted} Lesson Done`}
                                </Badge>
                                {hasAssignedLesson && (asg.accuracy != null || asg.wpm != null) && (
                                  <div className="text-base text-muted-foreground">
                                    {asg.wpm != null ? `${asg.wpm} WPM · ` : ""}
                                    {asg.accuracy != null ? `${asg.accuracy}% acc` : ""}
                                  </div>
                                )}
                              </div>
                            ) : eff === "in_progress" ? (
                              <div className="space-y-1">
                                <Badge variant="default" className="gap-1">
                                  <Clock className="h-3.5 w-3.5" />
                                  {hasAssignedLesson
                                    ? `In Progress (${asg.stagesDone}/${asg.stagesTotal})`
                                    : `${s.progress.totalStagesDone} Stages Played`}
                                </Badge>
                                {hasAssignedLesson && (
                                  <div className="h-2 w-28 border border-border bg-[#1b1626]">
                                    <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                                  </div>
                                )}
                              </div>
                            ) : (
                              <Badge variant="destructive" className="gap-1 bg-destructive/20 text-destructive border border-destructive/40">
                                <CircleDashed className="h-3.5 w-3.5" />
                                Not Started
                              </Badge>
                            )}

                            {hasSpellingList && (
                              <div className="mt-1 text-sm">
                                {s.progress.spellingList.state === "done" ? (
                                  <span className="text-[#6edc8c]">
                                    ✓ Spelling List Done
                                    {s.progress.spellingList.accuracy != null
                                      ? ` (${s.progress.spellingList.accuracy}%)`
                                      : ""}
                                  </span>
                                ) : (
                                  <span className="text-muted-foreground">· Spelling List Pending</span>
                                )}
                              </div>
                            )}
                          </td>

                          <td className="py-3 px-3">
                            {showPictures ? (
                              <button
                                type="button"
                                onClick={() => setEditingStudent(s)}
                                className="inline-flex items-center gap-2 border-2 border-border bg-[#1b1626] px-2.5 py-1 hover:border-primary cursor-pointer"
                                title="Click to change Secret Picture"
                              >
                                <SecretPictureIcon id={s.secret_picture_id} size={26} />
                                <span className="text-lg">{pic?.label || s.secret_picture_id}</span>
                              </button>
                            ) : (
                              <span className="text-muted-foreground">••••••</span>
                            )}
                          </td>

                          <td className="py-3 px-3">
                            <div className="flex flex-wrap gap-1.5 text-base">
                              <span className="border border-accent/40 bg-[#1b1626] px-2 py-0.5 text-accent">
                                Type: ★{s.progress.subjects.typing.stars}
                              </span>
                              <span className="border border-primary/40 bg-[#1b1626] px-2 py-0.5 text-primary">
                                Math: ★{s.progress.subjects.math.stars}
                              </span>
                              <span className="border border-[#e89ac0]/40 bg-[#1b1626] px-2 py-0.5 text-[#e89ac0]">
                                Spell: ★{s.progress.subjects.spell.stars}
                              </span>
                            </div>
                          </td>

                          <td className="py-3 px-3">
                            <div>{s.avg_wpm ? `${s.avg_wpm} WPM` : "–"}</div>
                            <div className="text-base text-muted-foreground">
                              {s.avg_acc ? `${s.avg_acc}% acc` : "No typing yet"}
                            </div>
                          </td>

                          <td className="py-3 px-3 text-muted-foreground">{formatAgo(s.updated_at)}</td>

                          <td className="py-3 pl-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              <Button
                                type="button"
                                variant="teal"
                                size="sm"
                                onClick={() => {
                                  setProgressSubject("typing");
                                  setSelectedProgressStudentId(s.id);
                                }}
                              >
                                <BarChart3 className="h-4 w-4" />
                                Details
                              </Button>
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={() => handleRemoveStudent(s.id, s.first_name)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Class Controls & Assignments */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Class Controls &amp; Assignments</CardTitle>
              <CardDescription>
                Assign a lesson to track who has completed it above, or toggle Focus Mode and subjects.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant={classroom.focus_mode ? "teal" : "outline"}
                  onClick={() =>
                    patchClass(
                      { focusMode: !classroom.focus_mode },
                      `Focus Mode turned ${!classroom.focus_mode ? "ON" : "OFF"}.`,
                    )
                  }
                >
                  Focus Mode: {classroom.focus_mode ? "ON" : "OFF"}
                </Button>
                <Button
                  type="button"
                  variant={classroom.allow_math ? "default" : "outline"}
                  onClick={() =>
                    patchClass(
                      { allowMath: !classroom.allow_math },
                      `Math ${!classroom.allow_math ? "enabled" : "hidden"} for class.`,
                    )
                  }
                >
                  Math: {classroom.allow_math ? "ON" : "OFF"}
                </Button>
                <Button
                  type="button"
                  variant={classroom.allow_spell ? "default" : "outline"}
                  onClick={() =>
                    patchClass(
                      { allowSpell: !classroom.allow_spell },
                      `Spelling ${!classroom.allow_spell ? "enabled" : "hidden"} for class.`,
                    )
                  }
                >
                  Spelling: {classroom.allow_spell ? "ON" : "OFF"}
                </Button>
              </div>

              <div className="border-t-2 border-border pt-4 space-y-3">
                <label className="block text-xl text-accent">Assign Lesson (Teacher&apos;s Pick)</label>
                <div className="grid grid-cols-[120px_1fr] gap-2">
                  <select
                    value={assignStream}
                    onChange={(e) => setAssignStream(e.target.value)}
                    className="bg-[#1b1626] border-3 border-border px-2 py-2 text-xl text-foreground"
                  >
                    <option value="typing">Typing</option>
                    <option value="math">Math</option>
                    <option value="spell">Spelling</option>
                  </select>
                  <select
                    value={assignIndex}
                    onChange={(e) => setAssignIndex(Number(e.target.value))}
                    className="bg-[#1b1626] border-3 border-border px-2 py-2 text-xl text-foreground"
                  >
                    {TYPING_LESSONS.map((label, idx) => (
                      <option key={label} value={idx}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="teal" size="sm" onClick={saveAssignment}>
                    Assign to Class
                  </Button>
                  {classroom.assigned_lesson && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => patchClass({ assignedLesson: null }, "Cleared assigned lesson.")}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Class Spelling Word List</CardTitle>
              <CardDescription>Send a custom list of weekly spelling words to every student.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                value={spellTitle}
                onChange={(e) => setSpellTitle(e.target.value)}
                placeholder="Week 3 Words"
                maxLength={40}
              />
              <textarea
                rows={4}
                value={spellWords}
                onChange={(e) => setSpellWords(e.target.value)}
                placeholder={"planet\nocean\nfriend\nadventure"}
                className="w-full bg-[#1b1626] border-3 border-border p-3 text-xl text-foreground focus:outline-none focus:border-accent"
              />
              <Button type="button" variant="teal" size="sm" onClick={saveSpellingList}>
                Send Word List to Class
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Add Student Section */}
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  Add Students to {classroom.name}
                </CardTitle>
                <CardDescription>
                  Each student logs in on <b>/login</b> using class code <b>{classroom.code}</b>, their name, and
                  their Secret Picture.
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={addMode === "single" ? "default" : "outline"}
                  onClick={() => setAddMode("single")}
                >
                  Single Student
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={addMode === "bulk" ? "default" : "outline"}
                  onClick={() => setAddMode("bulk")}
                >
                  <Users className="h-4 w-4" />
                  Bulk Import
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {addMode === "single" ? (
              <form onSubmit={handleAddSingle} className="space-y-5">
                <div className="grid gap-4 md:grid-cols-[1fr_auto] items-end">
                  <div>
                    <label className="mb-1 block text-xl text-muted-foreground">Student First Name</label>
                    <Input
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="e.g. Lucas"
                      maxLength={30}
                    />
                  </div>
                  <Button type="submit" size="lg" disabled={adding}>
                    <UserPlus className="h-5 w-5" />
                    {adding ? "Adding..." : "Add Student"}
                  </Button>
                </div>

                <div>
                  <label className="mb-2 block text-xl text-muted-foreground">Choose Hero Avatar</label>
                  <div className="flex flex-wrap gap-2">
                    {HERO_AVATARS.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => setAvatar(h.id)}
                        className={`flex flex-col items-center gap-1 border-3 p-2 cursor-pointer transition ${
                          avatar === h.id
                            ? "border-primary bg-secondary"
                            : "border-border bg-[#1b1626] hover:border-accent"
                        }`}
                      >
                        <img src={h.img} alt={h.name} className="h-10 w-10 object-contain" />
                        <span className="text-base">{h.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-xl text-muted-foreground">
                      Assign Secret Picture:{" "}
                      <b className="text-primary">{SECRET_PICTURE_MAP[secretPictureId]?.label}</b>
                    </label>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setSecretPictureId(randomSecretPictureId())}
                    >
                      <Shuffle className="h-4 w-4" />
                      Randomize
                    </Button>
                  </div>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-12">
                    {SECRET_PICTURES.map((pic) => (
                      <button
                        key={pic.id}
                        type="button"
                        onClick={() => setSecretPictureId(pic.id)}
                        title={pic.label}
                        className={`flex flex-col items-center gap-1 border-3 p-2 cursor-pointer transition ${
                          secretPictureId === pic.id
                            ? "border-primary bg-secondary"
                            : "border-border bg-[#1b1626] hover:border-accent"
                        }`}
                      >
                        <SecretPictureIcon id={pic.id} size={40} />
                        <span className="text-sm leading-tight truncate w-full text-center">
                          {pic.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleBulkAdd} className="space-y-3">
                <label className="block text-xl text-muted-foreground">
                  Paste student first names (one per line or separated by commas). Avatars and Secret Pictures are
                  assigned automatically.
                </label>
                <textarea
                  rows={4}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={"Maya\nNoah\nSofia\nLiam"}
                  className="w-full bg-[#1b1626] border-3 border-border p-3 text-2xl text-foreground focus:outline-none focus:border-accent"
                />
                <Button type="submit" size="lg" disabled={adding}>
                  {adding ? "Importing..." : "Add All Students"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Detailed Student Progress Modal */}
      {progressStudent && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto">
          <Card className="w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="border-b-2 border-border">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={avatarImg(progressStudent.avatar)}
                    alt={progressStudent.first_name}
                    className="h-14 w-14 object-contain"
                  />
                  <div>
                    <CardTitle className="text-lg">{progressStudent.first_name}&apos;s Progress</CardTitle>
                    <CardDescription>
                      Class {classroom.name} · Last active {formatAgo(progressStudent.updated_at)}
                    </CardDescription>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setSelectedProgressStudentId(null)}
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-5 pt-4">
              {/* Top Stats Strip */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <div className="border-2 border-border bg-[#1b1626] p-3 text-center">
                  <div className="text-base text-muted-foreground">Total Stars</div>
                  <div className="font-pixel-title text-base text-primary mt-1">
                    ★ {progressStudent.progress.totalStars}
                  </div>
                </div>
                <div className="border-2 border-border bg-[#1b1626] p-3 text-center">
                  <div className="text-base text-muted-foreground">Lessons Done</div>
                  <div className="font-pixel-title text-base text-[#6edc8c] mt-1">
                    {progressStudent.progress.totalLessonsCompleted}
                  </div>
                </div>
                <div className="border-2 border-border bg-[#1b1626] p-3 text-center">
                  <div className="text-base text-muted-foreground">Typing WPM</div>
                  <div className="font-pixel-title text-base text-accent mt-1">
                    {progressStudent.avg_wpm || "–"}
                  </div>
                </div>
                <div className="border-2 border-border bg-[#1b1626] p-3 text-center">
                  <div className="text-base text-muted-foreground">Accuracy</div>
                  <div className="font-pixel-title text-base text-foreground mt-1">
                    {progressStudent.avg_acc ? `${progressStudent.avg_acc}%` : "–"}
                  </div>
                </div>
                <div className="border-2 border-border bg-[#1b1626] p-3 text-center">
                  <div className="text-base text-muted-foreground">Keylori</div>
                  <div className="font-pixel-title text-base text-[#e89ac0] mt-1">
                    {progressStudent.progress.keyloriCount}
                  </div>
                </div>
              </div>

              {/* Assigned Work Box */}
              {(hasAssignedLesson || hasSpellingList) && (
                <div className="border-3 border-border bg-[#1b1626] p-4 space-y-2">
                  <h4 className="font-pixel-title text-xs text-accent">Assigned Work</h4>
                  {hasAssignedLesson && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xl">
                      <span>
                        <b>{String(parsedAssign.stream || "typing").toUpperCase()}:</b>{" "}
                        {parsedAssign.title || `Lesson ${Number(parsedAssign.i) + 1}`}
                      </span>
                      {progressStudent.progress.assignment.state === "done" ? (
                        <Badge variant="green">✓ Completed</Badge>
                      ) : progressStudent.progress.assignment.state === "in_progress" ? (
                        <Badge variant="default">
                          In Progress ({progressStudent.progress.assignment.stagesDone}/
                          {progressStudent.progress.assignment.stagesTotal})
                        </Badge>
                      ) : (
                        <Badge variant="destructive">Not Started</Badge>
                      )}
                    </div>
                  )}
                  {hasSpellingList && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xl">
                      <span>
                        <b>Spelling Word List:</b> {parsedSpell.title}
                      </span>
                      {progressStudent.progress.spellingList.state === "done" ? (
                        <Badge variant="green">
                          ✓ Completed
                          {progressStudent.progress.spellingList.accuracy != null
                            ? ` (${progressStudent.progress.spellingList.accuracy}%)`
                            : ""}
                        </Badge>
                      ) : (
                        <Badge variant="destructive">Not Started</Badge>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Subject Tabs & Lesson Grid */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-2">
                    {(["typing", "math", "spell"] as SubjectTab[]).map((subj) => {
                      const subData = progressStudent.progress.subjects[subj];
                      return (
                        <Button
                          key={subj}
                          type="button"
                          size="sm"
                          variant={progressSubject === subj ? "teal" : "outline"}
                          onClick={() => setProgressSubject(subj)}
                        >
                          {subj === "typing" ? "Typing" : subj === "math" ? "Math" : "Spelling"} (
                          {subData.lessonsCompleted} done)
                        </Button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-3 text-base text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-3 w-3 bg-[#6edc8c] inline-block" /> Done
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-3 w-3 bg-primary inline-block" /> In Progress
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-3 w-3 bg-secondary border border-border inline-block" /> Not Started
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {progressStudent.progress.subjects[progressSubject].lessons.map((lesson) => {
                    const borderStyle =
                      lesson.state === "done"
                        ? "border-[#6edc8c] bg-[#6edc8c]/10"
                        : lesson.state === "in_progress"
                          ? "border-primary bg-primary/10"
                          : "border-border bg-[#1b1626] opacity-75";
                    return (
                      <div key={lesson.index} className={`border-2 p-2.5 ${borderStyle}`}>
                        <div className="flex items-center justify-between text-base">
                          <span className="font-pixel-title text-[11px] text-muted-foreground">
                            #{lesson.number}
                          </span>
                          {lesson.state === "done" ? (
                            <span className="text-[#6edc8c] text-base">✓ Done</span>
                          ) : lesson.state === "in_progress" ? (
                            <span className="text-primary text-base">
                              {lesson.stagesDone}/{lesson.stagesTotal}
                            </span>
                          ) : (
                            <span className="text-muted-foreground text-base">0/{lesson.stagesTotal}</span>
                          )}
                        </div>
                        <div className="mt-1 text-lg leading-tight text-foreground truncate" title={lesson.title}>
                          {lesson.title}
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-sm text-muted-foreground">
                          <span className="inline-flex items-center gap-1 text-primary">
                            <Star className="h-3 w-3 fill-current" />
                            {lesson.stars}
                          </span>
                          <div className="h-1.5 w-16 bg-[#120e1e] overflow-hidden">
                            <div
                              className={lesson.state === "done" ? "h-full bg-[#6edc8c]" : "h-full bg-primary"}
                              style={{ width: `${Math.round((lesson.stagesDone / lesson.stagesTotal) * 100)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modal to change a student's Secret Picture */}
      {editingStudent && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>Change Secret Picture · {editingStudent.first_name}</CardTitle>
              <CardDescription>Tap a new Secret Picture for {editingStudent.first_name}.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-4 gap-2">
                {SECRET_PICTURES.map((pic) => (
                  <button
                    key={pic.id}
                    type="button"
                    onClick={() => handleChangePicture(editingStudent.id, pic.id)}
                    className={`flex flex-col items-center gap-1 border-3 p-2 cursor-pointer ${
                      editingStudent.secret_picture_id === pic.id
                        ? "border-primary bg-secondary"
                        : "border-border bg-[#1b1626] hover:border-accent"
                    }`}
                  >
                    <SecretPictureIcon id={pic.id} size={44} />
                    <span className="text-base">{pic.label}</span>
                  </button>
                ))}
              </div>
              <Button variant="outline" className="w-full" onClick={() => setEditingStudent(null)}>
                Cancel
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Printable Student Login Cards */}
      <div className="hidden print:block p-6">
        <h1 className="text-2xl font-bold mb-2">
          Keyloria Kingdom · Student Login Cards ({classroom.name})
        </h1>
        <p className="mb-6 text-sm">
          Go to <b>/login</b> · Enter Class Code <b>{classroom.code}</b> · Pick your Name · Tap your Secret Picture!
        </p>
        <div className="grid grid-cols-2 gap-4">
          {students.map((s) => {
            const pic = SECRET_PICTURE_MAP[s.secret_picture_id];
            return (
              <div
                key={s.id}
                className="border-2 border-black p-4 flex items-center justify-between gap-4 break-inside-avoid"
              >
                <div>
                  <div className="text-xs uppercase tracking-wider">Keyloria Kingdom</div>
                  <div className="text-xl font-bold">{s.first_name}</div>
                  <div className="text-sm mt-1">
                    Class Code: <b>{classroom.code}</b>
                  </div>
                  <div className="text-sm">
                    Secret Picture: <b>{pic?.label}</b>
                  </div>
                </div>
                <SecretPictureIcon id={s.secret_picture_id} size={64} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
