import { NextResponse } from "next/server";
import { getCurrentStudent } from "@/lib/auth";
import { getStudentSave } from "@/lib/db";

const ENGINE_SCRIPTS = [
  "pixel-art.js",
  "flavor-text.js",
  "game.js",
  "savemerge.js",
  "worlds.js",
  "navigation.js",
  "arcade-options.js",
  "ghost-race.js",
  "extras.js",
  "story.js",
  "bosses.js",
  "daily.js",
  "phase3.js",
  "heroes2.js",
  "texts.js",
  "practice2.js",
  "bridge.js",
  "insanity.js",
  "results2.js",
  "settings2.js",
  "voice.js",
  "stats.js",
  "fixes.js",
  "hiscores.js",
  "lessons9.js",
  "groups.js",
  "grownups.js",
  "mobile.js",
  "fullscreen.js",
  "heroes3.js",
  "difficulty.js",
  "arcart.js",
  "codecourse.js",
  "spelling.js",
  "a11y.js",
  "runner.js",
  "runner-goals.js",
  "runner-paths.js",
  "runner-boss.js",
  "runner-action.js",
  "runner-jumps.js",
  "runner-lesson.js",
  "kl-guard.js",
  "streams.js",
  "stream-worlds.js",
  "math-data.js",
  "math-k1.js",
  "math-g23.js",
  "math-g45.js",
  "math-g68.js",
  "math-mix.js",
  "spell-data.js",
  "spell-w1.js",
  "spell-w2-3.js",
  "spell-w4-5.js",
  "spell-w6-7.js",
  "spell-w8-9.js",
  "spell-w10-12.js",
  "math-teach-1.js",
  "math-teach-2.js",
  "math-teach-3.js",
  "math.js",
  "spell-adv.js",
  "practice-streams.js",
  "spell-list.js",
  "runner-math.js",
  "runner-spell.js",
  "arcade-streams.js",
  "arcade-math-games.js",
  "arcade-spell-games.js",
];

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getCurrentStudent();
  if (!session) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const saveRow = await getStudentSave(session.student.id);
  const bootstrap = {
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
    },
    save: saveRow ? JSON.parse(saveRow.save_json) : null,
  };

  const safeJson = JSON.stringify(bootstrap).replace(/</g, "\\u003c");
  const scriptTags = ENGINE_SCRIPTS.map((s) => `<script src="/engine/${s}?v=sd2"></script>`).join("\n");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <base href="/">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Keyloria Kingdom · Play</title>
  <link rel="preload" href="/fonts/jersey10.woff" as="font" type="font/woff" crossorigin>
  <link rel="preload" href="/fonts/pressstart2p.woff" as="font" type="font/woff" crossorigin>
  <link rel="stylesheet" href="/engine/styles.css">
</head>
<body>
  <div class="sky" aria-hidden="true"></div>
  <main class="app">
    <section id="s-home" class="screen"></section>
    <section id="s-map" class="screen" hidden></section>
    <section id="s-play" class="screen" hidden>
      <header class="hud" id="hud"></header>
      <div class="arena" id="arena"></div>
      <div class="strip-wrap">
        <div class="strip" id="strip"><div class="strip-in" id="stripIn"></div></div>
        <div class="fhint" id="fhint"></div>
      </div>
      <div class="kbwrap" id="kbwrap"><div id="kb" class="kb"></div><div id="hands" class="hands"></div></div>
    </section>
    <section id="s-game" class="screen" hidden>
      <div id="gnotice" hidden></div>
      <header class="hud" id="ghud"></header>
      <div class="garena" id="garena"></div>
      <div class="strip-wrap" id="gsw"><div class="strip" id="gstrip"><div class="strip-in" id="gstripIn"></div></div></div>
      <div class="fhint" id="ghint"></div>
    </section>
    <section id="s-arcade" class="screen" hidden></section>
    <section id="s-parents" class="screen" hidden></section>
    <section id="s-binder" class="screen" hidden></section>
    <section id="s-shop" class="screen" hidden></section>
  </main>
  <div id="modal" class="modal" hidden><div class="mbox" id="mbox"></div></div>
  <div id="toast" class="toast" hidden></div>

  <script>window.__KK_SESSION = ${safeJson};</script>
  <script src="/engine/db-bridge-pre.js"></script>
  ${scriptTags}
  <script src="/engine/db-bridge-post.js?v=sd5"></script>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
