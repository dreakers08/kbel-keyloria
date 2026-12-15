"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, KeyRound, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SecretPictureIcon } from "@/components/secret-picture-icon";
import { HERO_AVATARS, SECRET_PICTURES } from "@/lib/secret-pictures";

interface StudentOption {
  id: string;
  firstName: string;
  avatar: string;
}

interface ClassLookup {
  classId: string;
  className: string;
  classCode: string;
  gradeLevel: string;
  students: StudentOption[];
}

export function StudentLoginClient() {
  const router = useRouter();
  const [step, setStep] = useState<"code" | "student" | "picture">("code");
  const [code, setCode] = useState("");
  const [classInfo, setClassInfo] = useState<ClassLookup | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<StudentOption | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const lookupClass = async (targetCode: string) => {
    const clean = targetCode.trim().toUpperCase();
    if (!clean) {
      setError("Please enter your class code.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/auth/student/class?code=${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Class not found.");
        return;
      }
      setClassInfo(data);
      setCode(data.classCode);
      setStep("student");
    } catch {
      setError("Could not connect. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const pickPicture = async (pictureId: string) => {
    if (!classInfo || !selectedStudent) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/student/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classCode: classInfo.classCode,
          studentId: selectedStudent.id,
          secretPictureId: pictureId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Oops! That is not your secret picture.");
        return;
      }
      router.push("/play");
      router.refresh();
    } catch {
      setError("Could not sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const avatarImg = (id: string) =>
    HERO_AVATARS.find((h) => h.id === id)?.img || "/site/img/hero_pop.png";

  return (
    <div className="relative min-h-screen px-4 py-8">
      <div className="pixel-stars" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2 text-2xl text-primary hover:underline">
            <ArrowLeft className="h-5 w-5" />
            Home
          </Link>
          <Link href="/teacher/login" className="text-xl text-accent hover:underline">
            Teacher Login →
          </Link>
        </div>

        <div className="mb-6 text-center">
          <img src="/site/img/logo.png" alt="Keyloria Kingdom" className="mx-auto mb-3 h-16 w-auto" />
          <h1 className="font-pixel-title text-lg text-primary sm:text-xl">Student Login</h1>
          <p className="mt-1 text-2xl text-muted-foreground">
            Enter your class code, pick your name, and tap your Secret Picture!
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>
                {step === "code" && "Step 1 · Class Code"}
                {step === "student" && `Step 2 · Who are you? (${classInfo?.className})`}
                {step === "picture" && `Step 3 · ${selectedStudent?.firstName}'s Secret Picture`}
              </CardTitle>
              {step !== "code" && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setError("");
                    if (step === "picture") {
                      setStep("student");
                      setSelectedStudent(null);
                    } else {
                      setStep("code");
                      setClassInfo(null);
                    }
                  }}
                >
                  ← Back
                </Button>
              )}
            </div>
            <CardDescription>
              {step === "code" && "Ask your teacher for your 6-letter class code."}
              {step === "student" && "Tap your hero card to continue."}
              {step === "picture" && "Tap the Secret Picture your teacher gave you to unlock your account."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {error && (
              <div className="border-2 border-destructive bg-destructive/15 px-4 py-2.5 text-xl text-destructive">
                {error}
              </div>
            )}

            {step === "code" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  lookupClass(code);
                }}
                className="space-y-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Input
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="e.g. DEMO01"
                    maxLength={8}
                    autoFocus
                    className="text-center font-pixel-title text-xl uppercase tracking-widest"
                  />
                  <Button type="submit" size="lg" disabled={loading}>
                    <KeyRound className="h-5 w-5" />
                    {loading ? "Checking..." : "Find Class"}
                  </Button>
                </div>

                <div className="border-t-2 border-border pt-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xl text-muted-foreground">
                    Want to try right now? Use demo class <b className="text-primary">DEMO01</b> (Mia = Gold Star)
                  </span>
                  <Button
                    type="button"
                    variant="teal"
                    size="sm"
                    onClick={() => lookupClass("DEMO01")}
                    disabled={loading}
                  >
                    <Sparkles className="h-4 w-4" />
                    Try DEMO01
                  </Button>
                </div>
              </form>
            )}

            {step === "student" && classInfo && (
              <div>
                {classInfo.students.length === 0 ? (
                  <p className="py-6 text-center text-2xl text-muted-foreground">
                    No students have been added to this class yet. Ask your teacher to add you on the Teacher Dashboard!
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {classInfo.students.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSelectedStudent(s);
                          setError("");
                          setStep("picture");
                        }}
                        className="flex flex-col items-center gap-2 border-3 border-border bg-[#1b1626] p-4 text-center transition hover:-translate-y-1 hover:border-primary cursor-pointer"
                      >
                        <img src={avatarImg(s.avatar)} alt={s.firstName} className="h-16 w-16 object-contain" />
                        <span className="text-2xl text-foreground">{s.firstName}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {step === "picture" && selectedStudent && (
              <div className="space-y-4">
                <div className="flex items-center gap-3 border-2 border-border bg-[#1b1626] px-4 py-3">
                  <img
                    src={avatarImg(selectedStudent.avatar)}
                    alt={selectedStudent.firstName}
                    className="h-12 w-12 object-contain"
                  />
                  <div>
                    <div className="text-2xl text-primary">{selectedStudent.firstName}</div>
                    <div className="text-lg text-muted-foreground">Class {classInfo?.classCode}</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {SECRET_PICTURES.map((pic) => (
                    <button
                      key={pic.id}
                      type="button"
                      disabled={loading}
                      onClick={() => pickPicture(pic.id)}
                      className="group flex flex-col items-center gap-2 border-3 border-border bg-[#1b1626] p-3 transition hover:-translate-y-1 hover:border-accent cursor-pointer disabled:opacity-50"
                    >
                      <SecretPictureIcon
                        id={pic.id}
                        size={64}
                        className="border-2 border-[#3a2f4e] group-hover:scale-105 transition-transform"
                      />
                      <span className="text-xl text-muted-foreground group-hover:text-foreground">
                        {pic.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
