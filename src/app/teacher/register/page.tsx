"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function TeacherRegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/teacher/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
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
          <Link href="/teacher/login" className="text-xl text-accent hover:underline">
            Sign In →
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Create Teacher Account</CardTitle>
            <CardDescription>
              Set up your classroom portal to create classes and issue Secret Picture logins to students.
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
                <label className="mb-1 block text-xl text-muted-foreground">Teacher Name</label>
                <Input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ms. Rivera"
                />
              </div>

              <div>
                <label className="mb-1 block text-xl text-muted-foreground">Email</label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rivera@school.edu"
                />
              </div>

              <div>
                <label className="mb-1 block text-xl text-muted-foreground">Password (min 6 chars)</label>
                <Input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                <UserPlus className="h-5 w-5" />
                {loading ? "Creating account..." : "Create Account"}
              </Button>

              <p className="text-center text-xl text-muted-foreground">
                Already have an account?{" "}
                <Link href="/teacher/login" className="text-primary underline">
                  Sign in
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
