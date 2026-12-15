"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Cloud, Home, LogOut } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SecretPictureIcon } from "@/components/secret-picture-icon";
import { HERO_AVATARS } from "@/lib/secret-pictures";

export function PlayShellClient({
  student,
  classroom,
}: {
  student: { id: string; firstName: string; avatar: string; secretPictureId: string };
  classroom: { name: string; code: string; focusMode: boolean };
}) {
  const router = useRouter();
  const [syncState, setSyncState] = useState<"ready" | "saving" | "saved">("ready");

  useEffect(() => {
    const onMessage = async (e: MessageEvent) => {
      if (e.data?.type === "kk-syncing") {
        setSyncState("saving");
      } else if (e.data?.type === "kk-saved") {
        setSyncState("saved");
      } else if (e.data?.type === "kk-switch-student") {
        await fetch("/api/auth/student/logout", { method: "POST" });
        router.push("/login");
        router.refresh();
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [router]);

  const signOut = async () => {
    await fetch("/api/auth/student/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const avatarImg =
    HERO_AVATARS.find((h) => h.id === student.avatar)?.img || "/site/img/hero_pop.png";

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#1b1626]">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-3 border-border bg-[#171226] px-4 py-1.5">
        <div className="flex items-center gap-3">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xl text-muted-foreground hover:text-primary">
            <Home className="h-4 w-4" />
            <span className="hidden sm:inline">Home</span>
          </Link>
          <span className="text-border">|</span>
          <div className="flex items-center gap-2">
            <img src={avatarImg} alt="" className="h-7 w-7 object-contain" />
            <span className="text-2xl text-primary">{student.firstName}</span>
          </div>
          <SecretPictureIcon id={student.secretPictureId} size={24} className="border border-border" />
          <Badge variant="secondary" className="hidden sm:inline-flex">
            {classroom.name} ({classroom.code})
          </Badge>
          {classroom.focusMode && <Badge variant="teal">Focus Mode</Badge>}
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-lg text-muted-foreground">
            {syncState === "saving" ? (
              <>
                <Cloud className="h-4 w-4 animate-pulse text-primary" />
                Saving...
              </>
            ) : syncState === "saved" ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-[#6edc8c]" />
                Saved to class
              </>
            ) : (
              <>
                <Cloud className="h-4 w-4 text-accent" />
                Synced
              </>
            )}
          </span>
          <Button type="button" variant="outline" size="sm" onClick={signOut}>
            <LogOut className="h-4 w-4" />
            Switch Student
          </Button>
        </div>
      </header>

      <iframe
        src="/api/play-engine"
        title="Keyloria Kingdom Game"
        className="w-full flex-1 border-0 bg-[#1b1626]"
        allow="autoplay"
      />
    </div>
  );
}
