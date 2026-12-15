"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { SecretPictureIcon } from "./secret-picture-icon";

type TabId = "play" | "arcade" | "math" | "spelling" | "race" | "classroom";

const FACTS = [
  "bees make honey",
  "the sun is a star",
  "owls hunt at night",
  "frogs can jump far",
  "whales breathe air",
];
const VILL = ["v_imp", "v_inkblob", "v_inkling", "v_quill"];
const HEROES = ["pop", "pip", "rexo", "juno", "ember", "bruno", "mochi", "inky"];
const ARCADE_LIST = [
  { key: "racenet", name: "Race with Others", net: true },
  { key: "glitch", name: "Scrambler Attack" },
  { key: "bridge", name: "Story Bridge" },
  { key: "race", name: "Race with Keylori" },
  { key: "meteor", name: "Meteor Zap" },
  { key: "bubble", name: "Bubble Pop" },
  { key: "dig", name: "Treasure Dig" },
  { key: "keeper", name: "Keylori Keeper" },
];
const RACERS = [
  { name: "Mia", hero: "pop", d: 5.2 },
  { name: "Leo", hero: "rexo", d: 6.1 },
  { name: "Ava", hero: "juno", d: 4.6 },
  { name: "Kai", hero: "ember", d: 5.7 },
];

const CLASSROOM_STEPS = [
  {
    title: "Create a class",
    sub: "Get a short class code",
    time: 0,
    cap: "Sign in to Teacher Portal and create your class. You get a short code like DEMO01.",
  },
  {
    title: "Add students & Secret Pictures",
    sub: "Kid-friendly picture login",
    time: 13.75,
    cap: "Add students to your roster and assign or print each student's Secret Picture card.",
  },
  {
    title: "Assign a lesson",
    sub: "Pick from 117 lessons",
    time: 20.98,
    cap: "Choose a lesson in Typing, Math, or Spelling. It pops up as Teacher's pick at the top of their home screen.",
  },
  {
    title: "Watch progress",
    sub: "Saved directly to database",
    time: 33.5,
    cap: "See every student's stars, lessons completed, WPM, accuracy, and minutes played live.",
  },
  {
    title: "Race the class",
    sub: "Up to 40 racers",
    time: 53.33,
    cap: "Open a class race and watch live progress, accuracy, time, and right and wrong keys.",
  },
];

const SPELLING_STEPS = [
  { title: "Open Spelling", sub: "On the home screen", time: 0.4, cap: "Tap the pink SPELL tile on the home screen." },
  { title: "Pick your words", sub: "Grades K to 8", time: 3.68, cap: "Choose Word Sets and a grade, or a teacher list, Tricky Words or your own list." },
  { title: "Choose how to play", sub: "Look, Listen or Bee", time: 10.28, cap: "Look: see it, then type it from memory. Listen: hear it and type it. Bee Battle: beat the Bee boss." },
  { title: "Spell the words", sub: "Hints when you need them", time: 14.8, cap: "Press Space when ready and type the word. After a miss the next letter is shown." },
  { title: "Earn rewards", sub: "Stars, diamonds, medals", time: 28.63, cap: "Get stars, diamonds and XP, warm the Daily Egg, and earn a grade medal." },
  { title: "Bee Battle", sub: "Every perfect word hits", time: 35.57, cap: "Each perfect word hits the Bee. Win without losing a heart to unlock Buzz." },
  { title: "Teachers send lists", sub: "From the class dashboard", time: 47.7, cap: "In the Teacher Dashboard, enter weekly words and send them to every student in the class." },
];

function PillarCanvas({ kind }: { kind: "typing" | "math" | "spell" }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext("2d");
    if (!g) return;
    const P = {
      typing: ["#7fe8d0", "#3fa894"],
      math: ["#f0c860", "#c8981e"],
      spell: ["#e89ac0", "#a04c78"],
    }[kind];
    const F: Record<string, string[]> = {
      "1": [".#.", "##.", ".#.", ".#.", "###"],
      "2": ["###", "..#", "###", "#..", "###"],
      "3": ["###", "..#", ".##", "..#", "###"],
      A: [".#.", "#.#", "###", "#.#", "#.#"],
      B: ["##.", "#.#", "##.", "#.#", "##."],
      C: [".##", "#..", "#..", "#..", ".##"],
    };
    const [cap, dk] = P;
    const K = "#fff6e0";
    const I = "#1a1030";
    const r = (x: number, y: number, w: number, h: number, f: string) => {
      g.fillStyle = f;
      g.fillRect(x, y, w, h);
    };
    g.clearRect(0, 0, 19, 14);
    r(0, 0, 19, 14, I);
    r(1, 1, 17, 10, cap);
    r(1, 11, 17, 2, dk);
    r(1, 1, 17, 1, K);
    [
      [0, 0],
      [18, 0],
      [0, 13],
      [18, 13],
    ].forEach(([x, y]) => g.clearRect(x, y, 1, 1));
    if (kind === "typing") {
      [3, 6, 9, 12, 15].forEach((x) => {
        r(x, 3, 2, 2, K);
        r(x, 5, 2, 1, dk);
      });
      [4, 7, 10, 13].forEach((x) => {
        r(x, 6, 2, 2, K);
        r(x, 8, 2, 1, dk);
      });
      r(5, 9, 9, 2, K);
      r(5, 11, 9, 1, dk);
    } else {
      (kind === "math" ? "123" : "ABC").split("").forEach((ch, k) => {
        F[ch].forEach((row, y) => {
          for (let x = 0; x < 3; x++) {
            if (row[x] === "#") r(3 + k * 5 + x, 3 + y, 1, 1, I);
          }
        });
      });
    }
  }, [kind]);

  return (
    <canvas
      ref={ref}
      width={19}
      height={14}
      className="mx-auto block h-[84px] w-[114px]"
      style={{ imageRendering: "pixelated" }}
    />
  );
}

export function LandingClient({
  isStudentSignedIn,
  isTeacherSignedIn,
}: {
  isStudentSignedIn: boolean;
  isTeacherSignedIn: boolean;
}) {
  const [activeTab, setActiveTab] = useState<TabId>("play");
  const [factIndex, setFactIndex] = useState(0);
  const [pos, setPos] = useState(0);
  const [hits, setHits] = useState(0);
  const [beamOn, setBeamOn] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [miniPos, setMiniPos] = useState(0);
  const [classStep, setClassStep] = useState(0);
  const [spellStep, setSpellStep] = useState(0);
  const classVidRef = useRef<HTMLVideoElement | null>(null);
  const spellVidRef = useRef<HTMLVideoElement | null>(null);

  const currentFact = FACTS[factIndex];
  const wordCount = useMemo(() => currentFact.split(" ").length, [currentFact]);
  const hpPct = Math.max(0, 100 - (hits / wordCount) * 100);

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(() => {
      if (cancelled) return;
      if (pos >= currentFact.length) {
        setTimeout(() => {
          if (cancelled) return;
          setFactIndex((prev) => (prev + 1) % FACTS.length);
          setPos(0);
          setHits(0);
        }, 700);
        return;
      }
      const ch = currentFact[pos];
      setActiveKey(ch);
      setTimeout(() => !cancelled && setActiveKey(null), 130);
      setPos((p) => p + 1);
      if (ch === " " || pos + 1 === currentFact.length) {
        setHits((h) => h + 1);
        setBeamOn(true);
        setTimeout(() => !cancelled && setBeamOn(false), 380);
      }
    }, currentFact[pos] === " " ? 260 : 175);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [pos, factIndex, currentFact]);

  useEffect(() => {
    const MW = "fjfj ff jj";
    const id = setInterval(() => {
      setMiniPos((p) => (p + 1) % (MW.length + 4));
    }, 260);
    return () => clearInterval(id);
  }, []);

  const selectTab = (tab: TabId) => {
    setActiveTab(tab);
    const el = document.getElementById(tab);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const mwText = "fjfj ff jj";
  const mwClamped = Math.min(miniPos, mwText.length);

  return (
    <div className="kl-landing relative min-h-screen">
      <div className="pixel-stars" aria-hidden="true" />

      <header>
        <div className="wrap">
          <nav>
            <Link className="lgl" href="/play" aria-label="Play Keyloria Kingdom">
              <img className="lg" src="/site/img/logo.png" alt="Keyloria Kingdom" />
            </Link>
            <button
              type="button"
              className={`pbtn c-red ${activeTab === "play" ? "on" : ""}`}
              onClick={() => selectTab("play")}
            >
              How to play
            </button>
            <button
              type="button"
              className={`pbtn c-lav ${activeTab === "arcade" ? "on" : ""}`}
              onClick={() => selectTab("arcade")}
            >
              Arcade
            </button>
            <button
              type="button"
              className={`pbtn c-teal ${activeTab === "math" ? "on" : ""}`}
              onClick={() => selectTab("math")}
            >
              Math
            </button>
            <button
              type="button"
              className={`pbtn c-blue ${activeTab === "spelling" ? "on" : ""}`}
              onClick={() => selectTab("spelling")}
            >
              Spelling
            </button>
            <button
              type="button"
              className={`pbtn c-green ${activeTab === "race" ? "on" : ""}`}
              onClick={() => selectTab("race")}
            >
              Multiplayer
            </button>
            <button
              type="button"
              className={`pbtn c-gold ${activeTab === "classroom" ? "on" : ""}`}
              onClick={() => selectTab("classroom")}
            >
              For classrooms
            </button>
            <Link className="pbtn c-teal" href={isTeacherSignedIn ? "/teacher" : "/teacher/login"}>
              Teacher Portal
            </Link>
            <span className="prism">
              <Link className="pbtn c-gold" href={isStudentSignedIn ? "/play" : "/login"}>
                <img src="/site/img/ico_play.png" alt="" />
                {isStudentSignedIn ? "Continue Play" : "Student Login"}
              </Link>
            </span>
          </nav>
        </div>
      </header>

      <main className="relative z-10">
        <div className="wrap hero">
          <div>
            <Link href="/play">
              <img className="biglogo" src="/site/img/logo.png" alt="Keyloria Kingdom" />
            </Link>
            <h1>
              Typing, math and spelling in one <em>pixel adventure</em>
            </h1>
            <p className="lead">
              Kids zap Scramblers, befriend Keylori and grow at typing, math and spelling, one short
              lesson at a time. Now with Teacher Classrooms &amp; Secret Picture student accounts.
            </p>
            <div className="cta">
              <span className="prism">
                <Link className="pbtn c-gold" href={isStudentSignedIn ? "/play" : "/login"}>
                  <img src="/site/img/ico_play.png" alt="" />
                  {isStudentSignedIn ? "Enter Kingdom" : "Student Login"}
                </Link>
              </span>
              <Link className="pbtn c-teal" href={isTeacherSignedIn ? "/teacher" : "/teacher/login"}>
                <img src="/site/img/ico_book.png" alt="" />
                Teacher Dashboard
              </Link>
            </div>
            <p className="tiny">Free · Runs in the browser · Secret Picture login · Database saved</p>
            <p className="tiny">
              Demo class code: <b className="text-[#f0c860]">DEMO01</b> · Try Mia (Gold Star) or create your own class!
            </p>
          </div>

          <div>
            <div className="scene">
              <div className="cloud" style={{ top: "14%" }} />
              <div className="cloud" style={{ top: "30%", animationDelay: "-9s" }} />
              <div className="path" />
              <div className="strip">
                <b>{currentFact.slice(0, pos).replace(/ /g, "·")}</b>
                {pos < currentFact.length && (
                  <>
                    <u>{currentFact[pos] === " " ? "\u00A0" : currentFact[pos]}</u>
                    {currentFact.slice(pos + 1).replace(/ /g, "·")}
                  </>
                )}
              </div>
              <div className={`say ${beamOn ? "on" : ""}`}>Zap!</div>
              <img className="hs" src="/site/img/hero_pop.png" alt="" />
              <div className="bar">
                <i style={{ width: `${hpPct}%` }} />
              </div>
              <img
                className={`vs ${beamOn ? "hit" : ""}`}
                src={`/site/img/${VILL[factIndex % VILL.length]}.png`}
                alt=""
              />
              <div className={`beam ${beamOn ? "go" : ""}`} />
            </div>

            <div className="kb">
              {["qwertyuiop", "asdfghjkl;", "zxcvbnm,./"].map((row) => (
                <div className="row" key={row}>
                  {[...row].map((ch) => (
                    <span
                      key={ch}
                      className={`${ch === "f" || ch === "j" ? "home" : ""} ${activeKey === ch ? "on" : ""}`}
                    >
                      {ch.toUpperCase()}
                    </span>
                  ))}
                </div>
              ))}
              <div className="row">
                <span className={`sp ${activeKey === " " ? "on" : ""}`}>SPACE</span>
              </div>
            </div>
          </div>
        </div>

        <section className="wrap pillars" aria-label="Three subjects">
          <h2>Type &middot; Math &middot; Spell</h2>
          <div className="pl3">
            <button type="button" className="pil text-center" onClick={() => selectTab("play")}>
              <PillarCanvas kind="typing" />
              <b>TYPE</b>
              <span>Learn every key, finger by finger.</span>
            </button>
            <button type="button" className="pil m text-center" onClick={() => selectTab("math")}>
              <PillarCanvas kind="math" />
              <b>MATH</b>
              <span>Number sense, JK to Grade 8.</span>
            </button>
            <button type="button" className="pil s text-center" onClick={() => selectTab("spelling")}>
              <PillarCanvas kind="spell" />
              <b>SPELL</b>
              <span>Ontario word lists, look and type.</span>
            </button>
          </div>
        </section>

        {activeTab === "play" && (
          <section id="play" className="kl-sec">
            <div className="wrap">
              <div className="sec-h">
                <span className="tagbox" style={{ ["--c" as string]: "var(--red)", ["--c2" as string]: "var(--red2)" }}>
                  <b>
                    <i>HOW TO PLAY</i>
                  </b>
                </span>
                <h2>Four steps to fast fingers</h2>
                <p>
                  Every lesson is a quick battle. Typing the right keys powers your hero, and true fun
                  facts make every sentence worth reading.
                </p>
              </div>
              <div className="grid4">
                <div className="card">
                  <div className="stage">
                    <div className="cycle">
                      {HEROES.map((h, i) => (
                        <img key={h} src={`/site/img/hero_${h}.png`} style={{ animationDelay: `${i}s` }} alt="" />
                      ))}
                    </div>
                  </div>
                  <span className="num">STEP 1</span>
                  <h3>Pick a hero</h3>
                  <p>Log in with your Secret Picture, dress up your hero in the Hero Closet, and explore Keyloria.</p>
                </div>
                <div className="card">
                  <div className="stage">
                    <div className="mini-strip">
                      <b>{mwText.slice(0, mwClamped).replace(/ /g, "·")}</b>
                      {mwClamped < mwText.length && (
                        <>
                          <u>{mwText[mwClamped] === " " ? "·" : mwText[mwClamped]}</u>
                          {mwText.slice(mwClamped + 1).replace(/ /g, "·")}
                        </>
                      )}
                    </div>
                  </div>
                  <span className="num">STEP 2</span>
                  <h3>Type to zap</h3>
                  <p>Fingers home on F and J. Each right key zaps a Scrambler. Colors show which finger to use.</p>
                </div>
                <div className="card">
                  <div className="stage">
                    <div className="flipc">
                      <div className="in">
                        <div className="f" />
                        <div className="b">
                          <img src="/site/img/k_sproutle_0.png" alt="" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <span className="num">STEP 3</span>
                  <h3>Befriend Keylori</h3>
                  <p>Win a stage and a Keylori joins your collection. There are over 100 to find.</p>
                </div>
                <div className="card">
                  <div className="stage">
                    <div className="evo">
                      <img src="/site/img/k_embit_0.png" alt="" />
                      <img src="/site/img/k_embit_1.png" alt="" />
                      <img src="/site/img/k_embit_2.png" alt="" />
                      <div className="fl" />
                    </div>
                  </div>
                  <span className="num">STEP 4</span>
                  <h3>Evolve and level up</h3>
                  <p>Keep practicing and your Keylori evolve. Stars, diamonds and trophies sync to your class.</p>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === "arcade" && (
          <section id="arcade" className="kl-sec">
            <div className="wrap">
              <div className="sec-h">
                <span className="tagbox" style={{ ["--c" as string]: "var(--lav)", ["--c2" as string]: "var(--lav2)" }}>
                  <b>
                    <i>ARCADE</i>
                  </b>
                </span>
                <h2>Eight games for extra practice</h2>
                <p>Short, replayable games with high scores for every student, from Easy all the way to Beast mode.</p>
              </div>
              <div className="arc">
                {ARCADE_LIST.map((g) => (
                  <figure key={g.key} className={g.net ? "net" : ""}>
                    <div className="an" style={{ backgroundImage: `url(/site/img/arc_${g.key}.png)` }} />
                    <figcaption>{g.name}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {activeTab === "math" && (
          <section id="math" className="kl-sec">
            <div className="wrap">
              <div className="sec-h">
                <span className="tagbox" style={{ ["--c" as string]: "var(--orange)", ["--c2" as string]: "var(--orange2)" }}>
                  <b>
                    <i>MATH</i>
                  </b>
                </span>
                <h2>Practice number sense, one battle at a time</h2>
                <p>
                  Math is a full subject inside the same game: lessons in every world, with the same heroes,
                  Keylori and Boss Tests. Mapped to the Ontario Mathematics curriculum, JK to Grade 8.
                </p>
              </div>
              <div className="feats">
                <div className="feat">
                  <h4>Ontario curriculum, JK to Grade 8</h4>
                  <p>Counting and number sense up to fractions, ratios and algebra, with Canadian money and spelling.</p>
                </div>
                <div className="feat">
                  <h4>Battle with answers</h4>
                  <p>Type the answer to zap the Scrambler. Kids earn stars for getting it right, never for going fast.</p>
                </div>
                <div className="feat">
                  <h4>Progress for teachers</h4>
                  <p>Your Teacher Dashboard shows stars, lessons done and accuracy for each student automatically.</p>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === "spelling" && (
          <section id="spelling" className="kl-sec">
            <div className="wrap">
              <div className="sec-h">
                <span className="tagbox" style={{ ["--c" as string]: "var(--blue)", ["--c2" as string]: "var(--blue2)" }}>
                  <b>
                    <i>SPELLING</i>
                  </b>
                </span>
                <h2>Type it, spell it, beat the Bee</h2>
                <p>
                  Spelling is a full subject in the game: lessons in every world, Ontario-mapped word sets from
                  JK to Grade 8, your own weekly lists, and lists teachers send to the whole class.
                </p>
              </div>
              <div className="cls">
                <div className="steps">
                  {SPELLING_STEPS.map((s, i) => (
                    <button
                      key={s.title}
                      type="button"
                      className={spellStep === i ? "on" : ""}
                      onClick={() => {
                        setSpellStep(i);
                        if (spellVidRef.current) {
                          spellVidRef.current.currentTime = s.time + 0.01;
                          spellVidRef.current.play().catch(() => {});
                        }
                      }}
                    >
                      <b>{i + 1}</b>
                      <span>
                        {s.title}
                        <small>{s.sub}</small>
                      </span>
                    </button>
                  ))}
                </div>
                <div>
                  <div className="screen-box">
                    <div className="bar">
                      <i />
                      <i />
                      <i />
                      &nbsp;keyloria.online
                    </div>
                    <video
                      ref={spellVidRef}
                      muted
                      playsInline
                      controls
                      preload="metadata"
                      poster="/site/clips/spelling.jpg"
                    >
                      <source src="/site/clips/spelling.webm" type="video/webm" />
                      <source src="/site/clips/spelling.mp4" type="video/mp4" />
                    </video>
                  </div>
                  <p className="cap">
                    <b>Step {spellStep + 1}:</b> {SPELLING_STEPS[spellStep].cap}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === "race" && (
          <section id="race" className="kl-sec">
            <div className="wrap">
              <div className="sec-h">
                <span className="tagbox" style={{ ["--c" as string]: "var(--green)", ["--c2" as string]: "var(--green2)" }}>
                  <b>
                    <i>MULTIPLAYER</i>
                  </b>
                </span>
                <h2>Race your friends live</h2>
                <p>Host a race, share the link, and everyone types the same fun fact at the same time.</p>
              </div>
              <div className="mp">
                <ul>
                  <li><b>Host a race</b> and get a short room code to share with classmates.</li>
                  <li><b>Up to 40 racers</b> in one room, each shown with their own hero and outfit.</li>
                  <li><b>Five difficulty levels</b>, from Easy to Impossible.</li>
                  <li><b>Rematch</b> with one tap: everyone goes straight back to the race room.</li>
                  <li><b>Friend challenges</b>: share your Story Bridge score and friends race your ghost.</li>
                </ul>
                <div className="track">
                  <div className="flag" />
                  {RACERS.map((r, k) => (
                    <div className="ln" key={r.name}>
                      <div
                        className="rr"
                        style={{ ["--d" as string]: `${r.d + 2}s`, animationDelay: `${-k * 0.1}s` }}
                      >
                        <img src={`/site/img/hero_${r.hero}.png`} alt="" />
                        <small>{r.name}</small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === "classroom" && (
          <section id="classroom" className="kl-sec">
            <div className="wrap">
              <div className="sec-h">
                <span className="tagbox" style={{ ["--c" as string]: "var(--gold)", ["--c2" as string]: "var(--gold2)" }}>
                  <b>
                    <i>FOR CLASSROOMS</i>
                  </b>
                </span>
                <h2>Create classes &amp; log students in with Secret Pictures</h2>
                <p>
                  Teachers create classes, add students to the roster, and assign each student a Secret
                  Picture. Kids pick their name and tap their picture to play!
                </p>
              </div>

              <div className="cls">
                <div className="steps">
                  {CLASSROOM_STEPS.map((s, i) => (
                    <button
                      key={s.title}
                      type="button"
                      className={classStep === i ? "on" : ""}
                      onClick={() => {
                        setClassStep(i);
                        if (classVidRef.current) {
                          classVidRef.current.currentTime = s.time + 0.01;
                          classVidRef.current.play().catch(() => {});
                        }
                      }}
                    >
                      <b>{i + 1}</b>
                      <span>
                        {s.title}
                        <small>{s.sub}</small>
                      </span>
                    </button>
                  ))}
                </div>
                <div>
                  <div className="screen-box">
                    <div className="bar">
                      <i />
                      <i />
                      <i />
                      &nbsp;keyloria.online
                    </div>
                    <video
                      ref={classVidRef}
                      muted
                      playsInline
                      controls
                      preload="metadata"
                      poster="/site/clips/classroom.jpg"
                    >
                      <source src="/site/clips/classroom.webm" type="video/webm" />
                      <source src="/site/clips/classroom.mp4" type="video/mp4" />
                    </video>
                  </div>
                  <p className="cap">
                    <b>Step {classStep + 1}:</b> {CLASSROOM_STEPS[classStep].cap}
                  </p>
                </div>
              </div>

              <div className="subh">
                <span className="tagbox" style={{ ["--c" as string]: "var(--orange)", ["--c2" as string]: "var(--orange2)" }}>
                  <b>
                    <i>SECRET PICTURE ACCOUNTS</i>
                  </b>
                </span>
                <p className="text-[#c8bce0] text-2xl">Built for young typists—no complex passwords needed.</p>
              </div>

              <div className="safe">
                <div>
                  <div className="mb-3 flex items-center gap-3">
                    <SecretPictureIcon id="star" size={44} className="border-2 border-[#3a2f4e]" />
                    <SecretPictureIcon id="rocket" size={44} className="border-2 border-[#3a2f4e]" />
                    <SecretPictureIcon id="cat" size={44} className="border-2 border-[#3a2f4e]" />
                  </div>
                  <h4>Secret Picture Login</h4>
                  <p>
                    Each student gets a unique pixel-art Secret Picture (like Star, Rocket, or Kitty) and
                    printable login cards for easy classroom onboarding.
                  </p>
                </div>
                <div>
                  <h4>No chat · Safe by design</h4>
                  <p>
                    Kids cannot message strangers or chat. Teachers manage rosters, Focus Mode, and subject
                    permissions from the Teacher Dashboard.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="kl-sec">
          <div className="wrap">
            <div className="nums">
              <div><b>117</b><span>lessons</span></div>
              <div><b>12</b><span>worlds</span></div>
              <div><b>100+</b><span>Keylori to collect</span></div>
              <div><b>600+</b><span>fun facts to type</span></div>
              <div><b>40</b><span>racers per room</span></div>
            </div>
          </div>
        </section>

        <div className="wrap end">
          <img src="/site/img/hero_pip.png" alt="" />
          <h2>Ready to play?</h2>
          <div className="cta" style={{ justifyContent: "center" }}>
            <span className="prism">
              <Link className="pbtn c-gold" href={isStudentSignedIn ? "/play" : "/login"}>
                <img src="/site/img/ico_play.png" alt="" />
                Student Login
              </Link>
            </span>
            <Link className="pbtn c-teal" href={isTeacherSignedIn ? "/teacher" : "/teacher/login"}>
              <img src="/site/img/ico_book.png" alt="" />
              Teacher Portal
            </Link>
          </div>
        </div>
      </main>

      <footer className="wrap">
        <p>
          Keyloria Kingdom · Classroom &amp; Secret Picture Edition ·{" "}
          <Link href="/privacy" className="text-[#7fe8d0] underline">
            Privacy
          </Link>
        </p>
      </footer>
    </div>
  );
}
