import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="relative min-h-screen px-4 py-8">
      <div className="pixel-stars" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link href="/" className="text-2xl text-primary hover:underline">
            ◀ Keyloria Kingdom
          </Link>
          <Link
            href="/login"
            className="bg-primary px-4 py-2 font-pixel-title text-xs text-primary-foreground shadow-[0_5px_0_#b3850f]"
          >
            Student Login
          </Link>
        </div>

        <h1 className="font-pixel-title text-2xl text-primary leading-relaxed">Privacy</h1>
        <p className="mt-1 text-xl text-muted-foreground">
          Plain-language version for classrooms, teachers, and families.
        </p>

        <div className="mt-6 space-y-4">
          <section className="border-4 border-border bg-card p-5 shadow-[5px_5px_0_rgba(4,6,24,0.65)]">
            <h2 className="font-pixel-title text-sm text-accent mb-3">The short version</h2>
            <ul className="list-disc pl-6 space-y-1.5 text-xl text-foreground">
              <li>Students log in using a Class Code, their First Name, and a Secret Picture—no student email addresses or typed passwords required.</li>
              <li>Learning progress is stored securely in the local SQLite classroom database so students can continue from any classroom device.</li>
              <li>No ads. No third-party tracking or behavioral analytics.</li>
            </ul>
          </section>

          <section className="border-4 border-border bg-card p-5 shadow-[5px_5px_0_rgba(4,6,24,0.65)]">
            <h2 className="font-pixel-title text-sm text-accent mb-3">For schools &amp; teachers</h2>
            <p className="text-xl text-muted-foreground">
              Teachers create classes, add student first names, assign Secret Pictures, and monitor typing, math, and
              spelling progress on their private Teacher Dashboard. Students cannot chat or message anyone.
            </p>
          </section>

          <section className="border-4 border-border bg-card p-5 shadow-[5px_5px_0_rgba(4,6,24,0.65)]">
            <h2 className="font-pixel-title text-sm text-accent mb-3">Deleting data</h2>
            <p className="text-xl text-muted-foreground">
              Teachers can remove individual students or delete an entire class from the Teacher Dashboard at any time,
              which permanently removes those student records and saved game progress from the database.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
