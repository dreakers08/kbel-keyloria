"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogIn, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function TeacherLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/teacher/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      router.push("/teacher");
      router.refresh();
    } catch {
      setError("Could not connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen px-4 py-10">
      <div className="pixel-stars" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-2xl text-primary hover:underline">
            <ArrowLeft className="h-5 w-5" />
            Home
          </Link>
          <Link href="/login" className="text-xl text-accent hover:underline">
            Student Login →
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Teacher Sign In</CardTitle>
            <CardDescription>
              Manage your classes, add students, print Secret Picture cards, and track live progress.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              {error && (
                <div className="border-2 border-destructive bg-destructive/15 px-3 py-2 text-xl text-destructive">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xl text-muted-foreground">Email</label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="teacher@school.edu"
                />
              </div>

              <div>
                <label className="mb-1 block text-xl text-muted-foreground">Password</label>
                <Input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                <LogIn className="h-5 w-5" />
                {loading ? "Signing in..." : "Sign In"}
              </Button>

              <div className="border-t-2 border-border pt-4 space-y-3">
                <Button
                  type="button"
                  variant="teal"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setEmail("demo@keyloria.local");
                    setPassword("keyloria123");
                  }}
                >
                  <Sparkles className="h-4 w-4" />
                  Fill Demo Teacher (demo@keyloria.local)
                </Button>

                <p className="text-center text-xl text-muted-foreground">
                  New teacher?{" "}
                  <Link href="/teacher/register" className="text-primary underline">
                    Create a teacher account
                  </Link>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
