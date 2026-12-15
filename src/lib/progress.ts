export const STAGES_PER_LESSON = 8;

export const CORE_LESSON_TITLES: string[] = [
  "Keys F & J",
  "Keys D & K",
  "Keys S & L",
  "Keys A & ;",
  "Keys G & H",
  "Keys E & I",
  "Keys R & U",
  "Keys T & Y",
  "Keys W & O",
  "Keys Q & P",
  "Keys C & M",
  "Keys V & N",
  "Keys X & ,",
  "Keys Z & .",
  "Key B",
  "Big Letters",
  "Sentences",
  "Numbers 1 to 5",
  "Numbers 6 to 0",
  "Keyboard Master",
];

export type CompletionState = "done" | "in_progress" | "not_started" | "none";

export interface LessonProgressItem {
  index: number;
  number: number;
  title: string;
  stagesDone: number;
  stagesTotal: number;
  stars: number;
  state: "done" | "in_progress" | "not_started";
}

export interface SubjectProgressSummary {
  stars: number;
  stagesDone: number;
  lessonsCompleted: number;
  lessonsInProgress: number;
  lessons: LessonProgressItem[];
}

export interface AssignmentStatus {
  state: CompletionState;
  label: string;
  stagesDone: number;
  stagesTotal: number;
  accuracy: number | null;
  wpm: number | null;
  completedAt: string | null;
}

export interface StudentProgressSummary {
  assignment: AssignmentStatus;
  spellingList: {
    state: "done" | "not_started" | "none";
    label: string;
    accuracy: number | null;
    completedAt: string | null;
  };
  subjects: {
    typing: SubjectProgressSummary;
    math: SubjectProgressSummary;
    spell: SubjectProgressSummary;
  };
  keyloriCount: number;
  totalStagesDone: number;
  totalLessonsCompleted: number;
  totalStars: number;
}

interface RawSave {
  best?: Record<string, number>;
  streams?: Record<string, { best?: Record<string, number> }>;
  cards?: Record<string, unknown>;
  asgr?: Record<string, { at?: number; d?: number; w?: number; a?: number }>;
  asga?: { code?: string; i?: number; at?: number; stream?: string; st?: number[] };
}

interface AssignedLessonConfig {
  stream?: string;
  i?: number;
  title?: string;
  at?: number;
}

interface SpellingListConfig {
  title?: string;
  words?: string[];
  at?: number;
}

function summarizeSubject(
  bestMap: Record<string, number> | undefined,
  subjectId: "typing" | "math" | "spell",
): SubjectProgressSummary {
  const best = bestMap && typeof bestMap === "object" ? bestMap : {};
  let stars = 0;
  let stagesDone = 0;
  let lessonsCompleted = 0;
  let lessonsInProgress = 0;

  // Map stages done per lesson index
  const byLesson = new Map<number, { stages: Set<number>; stars: number }>();
  for (const [key, rawStars] of Object.entries(best)) {
    const val = Number(rawStars) || 0;
    if (val <= 0) continue;
    const [iStr, sStr] = key.split("-");
    const i = Number(iStr);
    const s = Number(sStr);
    if (!Number.isFinite(i) || !Number.isFinite(s)) continue;
    let entry = byLesson.get(i);
    if (!entry) {
      entry = { stages: new Set<number>(), stars: 0 };
      byLesson.set(i, entry);
    }
    entry.stages.add(s);
    entry.stars += Math.min(3, val);
    stars += Math.min(3, val);
    stagesDone += 1;
  }

  for (const entry of byLesson.values()) {
    if (entry.stages.size >= STAGES_PER_LESSON) {
      lessonsCompleted += 1;
    } else if (entry.stages.size > 0) {
      lessonsInProgress += 1;
    }
  }

  const lessons: LessonProgressItem[] = CORE_LESSON_TITLES.map((baseTitle, idx) => {
    const entry = byLesson.get(idx);
    const done = entry ? Math.min(STAGES_PER_LESSON, entry.stages.size) : 0;
    const lessonStars = entry ? entry.stars : 0;
    const state =
      done >= STAGES_PER_LESSON ? "done" : done > 0 ? "in_progress" : "not_started";
    const title =
      subjectId === "typing"
        ? baseTitle
        : subjectId === "math"
          ? `Math Lesson ${idx + 1}`
          : `Spelling Lesson ${idx + 1}`;
    return {
      index: idx,
      number: idx + 1,
      title,
      stagesDone: done,
      stagesTotal: STAGES_PER_LESSON,
      stars: lessonStars,
      state,
    };
  });

  return {
    stars,
    stagesDone,
    lessonsCompleted,
    lessonsInProgress,
    lessons,
  };
}

export function computeStudentProgress(
  saveJson: string | null | undefined,
  assignedLessonJson: string | null | undefined,
  spellingListJson: string | null | undefined,
): StudentProgressSummary {
  let save: RawSave = {};
  try {
    if (saveJson) save = JSON.parse(saveJson) as RawSave;
  } catch {
    save = {};
  }

  let assigned: AssignedLessonConfig | null = null;
  try {
    if (assignedLessonJson) assigned = JSON.parse(assignedLessonJson) as AssignedLessonConfig;
  } catch {
    assigned = null;
  }

  let spellList: SpellingListConfig | null = null;
  try {
    if (spellingListJson) spellList = JSON.parse(spellingListJson) as SpellingListConfig;
  } catch {
    spellList = null;
  }

  const typing = summarizeSubject(save.best, "typing");
  const math = summarizeSubject(save.streams?.math?.best, "math");
  const spell = summarizeSubject(save.streams?.spell?.best, "spell");

  // Assignment completion status
  let assignment: AssignmentStatus = {
    state: "none",
    label: "No task assigned",
    stagesDone: 0,
    stagesTotal: STAGES_PER_LESSON,
    accuracy: null,
    wpm: null,
    completedAt: null,
  };

  if (assigned && typeof assigned.i === "number") {
    const stream =
      assigned.stream === "math" || assigned.stream === "spell" ? assigned.stream : "typing";
    const idx = assigned.i;
    const rec = save.asgr?.[String(idx)];

    if (rec && (!assigned.at || rec.at === assigned.at)) {
      assignment = {
        state: "done",
        label: "Completed",
        stagesDone: STAGES_PER_LESSON,
        stagesTotal: STAGES_PER_LESSON,
        accuracy: typeof rec.a === "number" ? rec.a : null,
        wpm: stream === "typing" && typeof rec.w === "number" ? rec.w : null,
        completedAt: rec.d ? new Date(rec.d).toISOString() : null,
      };
    } else {
      // Check active assignment progress or bestMap stages
      const activeMatch =
        save.asga &&
        save.asga.i === idx &&
        (save.asga.stream || "typing") === stream &&
        (!assigned.at || save.asga.at === assigned.at);
      const activeStages = activeMatch && Array.isArray(save.asga?.st) ? save.asga.st.length : 0;

      const subj = stream === "math" ? math : stream === "spell" ? spell : typing;
      const lessonItem = subj.lessons.find((l) => l.index === idx);
      const bestStages = lessonItem ? lessonItem.stagesDone : 0;
      const stagesDone = Math.min(STAGES_PER_LESSON, Math.max(activeStages, bestStages));

      if (stagesDone >= STAGES_PER_LESSON) {
        assignment = {
          state: "done",
          label: "Completed",
          stagesDone: STAGES_PER_LESSON,
          stagesTotal: STAGES_PER_LESSON,
          accuracy: null,
          wpm: null,
          completedAt: null,
        };
      } else if (stagesDone > 0) {
        assignment = {
          state: "in_progress",
          label: `In progress (${stagesDone}/${STAGES_PER_LESSON})`,
          stagesDone,
          stagesTotal: STAGES_PER_LESSON,
          accuracy: null,
          wpm: null,
          completedAt: null,
        };
      } else {
        assignment = {
          state: "not_started",
          label: "Not started",
          stagesDone: 0,
          stagesTotal: STAGES_PER_LESSON,
          accuracy: null,
          wpm: null,
          completedAt: null,
        };
      }
    }
  }

  // Class spelling word list completion status
  let spellingList: StudentProgressSummary["spellingList"] = {
    state: "none",
    label: "No word list",
    accuracy: null,
    completedAt: null,
  };

  if (spellList && Array.isArray(spellList.words) && spellList.words.length > 0 && spellList.at) {
    const key = "L" + (spellList.at % 1e9);
    const rec = save.asgr?.[key];
    if (rec && rec.at === spellList.at) {
      spellingList = {
        state: "done",
        label: "Completed",
        accuracy: typeof rec.a === "number" ? rec.a : null,
        completedAt: rec.d ? new Date(rec.d).toISOString() : null,
      };
    } else {
      spellingList = {
        state: "not_started",
        label: "Not started",
        accuracy: null,
        completedAt: null,
      };
    }
  }

  const keyloriCount =
    save.cards && typeof save.cards === "object" ? Object.keys(save.cards).length : 0;

  return {
    assignment,
    spellingList,
    subjects: { typing, math, spell },
    keyloriCount,
    totalStagesDone: typing.stagesDone + math.stagesDone + spell.stagesDone,
    totalLessonsCompleted:
      typing.lessonsCompleted + math.lessonsCompleted + spell.lessonsCompleted,
    totalStars: typing.stars + math.stars + spell.stars,
  };
}
