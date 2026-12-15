"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Printer,
  RefreshCw,
  Shuffle,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SecretPictureIcon } from "@/components/secret-picture-icon";
import type { ClassRow, StudentWithStats } from "@/lib/db";
import {
  HERO_AVATARS,
  SECRET_PICTURES,
  SECRET_PICTURE_MAP,
  randomSecretPictureId,
} from "@/lib/secret-pictures";

const TYPING_LESSONS = [
  "Lesson 1: Keys F & J",
  "Lesson 2: Keys D & K",
  "Lesson 3: Keys S & L",
  "Lesson 4: Keys A & ;",
  "Lesson 5: Keys G & H",
  "Lesson 6: Keys E & I",
  "Lesson 7: Keys R & U",
  "Lesson 8: Keys T & Y",
  "Lesson 9: Keys W & O",
  "Lesson 10: Keys Q & P",
  "Lesson 11: Keys C & M",
  "Lesson 12: Keys V & N",
  "Lesson 13: Keys X & ,",
  "Lesson 14: Keys Z & .",
  "Lesson 15: Key B",
  "Lesson 16: Big Letters",
  "Lesson 17: Sentences",
  "Lesson 18: Numbers 1 to 5",
  "Lesson 19: Numbers 6 to 0",
  "Lesson 20: Keyboard Master",
];

function formatAgo(iso: string | null) {
  if (!iso) return "Never";
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 2) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`;
  return `${Math.round(mins / 1440)}d ago`;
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
  const parsedAssign = classroom.assigned_lesson ? JSON.parse(classroom.assigned_lesson) : null;
  const parsedSpell = classroom.class_spelling_words
    ? JSON.parse(classroom.class_spelling_words)
    : null;
  const [assignStream, setAssignStream] = useState<string>(parsedAssign?.stream || "typing");
  const [assignIndex, setAssignIndex] = useState<number>(parsedAssign?.i ?? 0);
  const [spellTitle, setSpellTitle] = useState<string>(parsedSpell?.title || "Weekly Words");
  const [spellWords, setSpellWords] = useState<string>(
    Array.isArray(parsedSpell?.words) ? parsedSpell.words.join("\n") : "",
  );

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
      setFeedback(`Added ${data.student.first_name} with Secret Picture "${SECRET_PICTURE_MAP[data.student.secret_picture_id]?.label}"!`);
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
      "Assigned lesson updated for all students in this class!",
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

        {/* Roster & Live Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Student Roster &amp; Live Progress ({students.length})</CardTitle>
            <CardDescription>
              Updates automatically every 10 seconds as students play in /play.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {students.length === 0 ? (
              <p className="py-8 text-center text-2xl text-muted-foreground">
                No students in this class yet. Add your first student above!
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xl">
                  <thead>
                    <tr className="border-b-3 border-border text-accent">
                      <th className="py-2.5 pr-4">Student</th>
                      <th className="py-2.5 px-3">Secret Picture</th>
                      <th className="py-2.5 px-3">XP / Gems</th>
                      <th className="py-2.5 px-3">Lessons</th>
                      <th className="py-2.5 px-3">WPM</th>
                      <th className="py-2.5 px-3">Accuracy</th>
                      <th className="py-2.5 px-3">Time</th>
                      <th className="py-2.5 px-3">Last Active</th>
                      <th className="py-2.5 pl-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => {
                      const pic = SECRET_PICTURE_MAP[s.secret_picture_id];
                      return (
                        <tr key={s.id} className="border-b border-border/60 hover:bg-secondary/30">
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-3">
                              <img src={avatarImg(s.avatar)} alt="" className="h-10 w-10 object-contain" />
                              <span className="text-2xl text-foreground">{s.first_name}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            {showPictures ? (
                              <button
                                type="button"
                                onClick={() => setEditingStudent(s)}
                                className="inline-flex items-center gap-2 border-2 border-border bg-[#1b1626] px-2.5 py-1 hover:border-primary cursor-pointer"
                                title="Click to change Secret Picture"
                              >
                                <SecretPictureIcon id={s.secret_picture_id} size={28} />
                                <span>{pic?.label || s.secret_picture_id}</span>
                              </button>
                            ) : (
                              <span className="text-muted-foreground">••••••</span>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <span className="text-primary">{s.xp} XP</span>{" "}
                            <span className="text-muted-foreground">· {s.gems}💎</span>
                          </td>
                          <td className="py-3 px-3">{s.lessons_done}</td>
                          <td className="py-3 px-3">{s.avg_wpm || "–"}</td>
                          <td className="py-3 px-3">{s.avg_acc ? `${s.avg_acc}%` : "–"}</td>
                          <td className="py-3 px-3">{s.minutes_played}m</td>
                          <td className="py-3 px-3 text-muted-foreground">{formatAgo(s.updated_at)}</td>
                          <td className="py-3 pl-3 text-right">
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              onClick={() => handleRemoveStudent(s.id, s.first_name)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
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
              <CardDescription>Control Focus Mode, subjects, and Teacher&apos;s Pick for the class.</CardDescription>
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
      </div>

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
