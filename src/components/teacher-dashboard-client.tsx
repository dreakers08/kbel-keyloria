"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, LogOut, Plus, Trash2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface ClassSummary {
  id: string;
  name: string;
  code: string;
  grade_level: string;
  focus_mode: number;
  allow_math: number;
  allow_spell: number;
  student_count: number;
}

const GRADES = [
  "Kindergarten (JK/SK)",
  "Grade 1",
  "Grade 2",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
];

export function TeacherDashboardClient({
  teacher,
  initialClasses,
}: {
  teacher: { id: string; name: string; email: string };
  initialClasses: ClassSummary[];
}) {
  const router = useRouter();
  const [classes, setClasses] = useState<ClassSummary[]>(initialClasses);
  const [name, setName] = useState("");
  const [gradeLevel, setGradeLevel] = useState("Grade 3");
  const [customCode, setCustomCode] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const createNewClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    setError("");
    try {
      const res = await fetch("/api/teacher/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          gradeLevel,
          customCode: customCode.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create class.");
        return;
      }
      setClasses((prev) => [{ ...data.classroom, student_count: 0 }, ...prev]);
      setName("");
      setCustomCode("");
    } catch {
      setError("Could not connect to server.");
    } finally {
      setCreating(false);
    }
  };

  const removeClass = async (id: string, className: string) => {
    if (!confirm(`Delete class "${className}" and all its students?`)) return;
    const res = await fetch(`/api/teacher/classes/${id}`, { method: "DELETE" });
    if (res.ok) {
      setClasses((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const logout = async () => {
    await fetch("/api/auth/teacher/logout", { method: "POST" });
    router.push("/teacher/login");
    router.refresh();
  };

  return (
    <div className="relative min-h-screen px-4 py-8">
      <div className="pixel-stars" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b-4 border-border pb-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <img src="/site/img/logo.png" alt="Keyloria Kingdom" className="h-12 w-auto" />
            </Link>
            <div>
              <h1 className="font-pixel-title text-base text-primary sm:text-lg">Teacher Portal</h1>
              <p className="text-xl text-muted-foreground">
                Signed in as <b className="text-foreground">{teacher.name}</b> ({teacher.email})
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/login">
              <Button variant="teal" size="sm">
                Student Login Page
              </Button>
            </Link>
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </header>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Create a New Class
            </CardTitle>
            <CardDescription>
              Create a classroom, get a class code, then add students with their Secret Pictures.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={createNewClass} className="grid gap-3 md:grid-cols-[1.5fr_1fr_1fr_auto] items-end">
              <div>
                <label className="mb-1 block text-lg text-muted-foreground">Class Name</label>
                <Input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Room 4 · Grade 3"
                  maxLength={50}
                />
              </div>
              <div>
                <label className="mb-1 block text-lg text-muted-foreground">Grade Level</label>
                <select
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value)}
                  className="w-full bg-[#1b1626] border-3 border-border px-3 py-2 text-2xl text-foreground focus:outline-none focus:border-accent"
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-lg text-muted-foreground">Code (optional)</label>
                <Input
                  value={customCode}
                  onChange={(e) => setCustomCode(e.target.value.toUpperCase())}
                  placeholder="Auto"
                  maxLength={8}
                  className="uppercase"
                />
              </div>
              <Button type="submit" size="lg" disabled={creating}>
                {creating ? "Creating..." : "Create Class"}
              </Button>
            </form>
            {error && <p className="mt-3 text-xl text-destructive">{error}</p>}
          </CardContent>
        </Card>

        <section className="space-y-3">
          <h2 className="font-pixel-title text-sm text-accent">Your Classes ({classes.length})</h2>
          {classes.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-2xl text-muted-foreground">
                You don&apos;t have any classes yet. Use the form above to create your first class!
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {classes.map((cls) => (
                <Card key={cls.id} className="flex flex-col justify-between">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <CardTitle className="text-foreground">{cls.name}</CardTitle>
                        <CardDescription className="mt-1">{cls.grade_level}</CardDescription>
                      </div>
                      <Badge variant="default" className="font-pixel-title text-xs px-3 py-1">
                        {cls.code}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">
                        <Users className="mr-1.5 h-4 w-4" />
                        {cls.student_count} {cls.student_count === 1 ? "student" : "students"}
                      </Badge>
                      {cls.focus_mode ? <Badge variant="teal">Focus Mode ON</Badge> : null}
                      {cls.allow_math ? <Badge variant="secondary">Math</Badge> : null}
                      {cls.allow_spell ? <Badge variant="secondary">Spelling</Badge> : null}
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t-2 border-border pt-3">
                      <Link href={`/teacher/classes/${cls.id}`} className="flex-1">
                        <Button className="w-full" variant="teal">
                          <BookOpen className="h-4 w-4" />
                          Manage Students &amp; Progress
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        aria-label={`Delete ${cls.name}`}
                        onClick={() => removeClass(cls.id, cls.name)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
