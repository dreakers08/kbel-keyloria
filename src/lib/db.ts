import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import type { DatabaseSync } from "node:sqlite";
import { randomHeroAvatarId, randomSecretPictureId } from "./secret-pictures";
import { computeStudentProgress, type StudentProgressSummary } from "./progress";

export interface TeacherRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  created_at: string;
}

export interface ClassRow {
  id: string;
  teacher_id: string;
  name: string;
  code: string;
  grade_level: string;
  focus_mode: number;
  allow_math: number;
  allow_spell: number;
  assigned_lesson: string | null;
  class_spelling_words: string | null;
  created_at: string;
}

export interface StudentRow {
  id: string;
  class_id: string;
  first_name: string;
  avatar: string;
  secret_picture_id: string;
  created_at: string;
}

export interface StudentWithStats extends StudentRow {
  xp: number;
  gems: number;
  lessons_done: number;
  avg_wpm: number;
  avg_acc: number;
  minutes_played: number;
  current_stream: string;
  updated_at: string | null;
  progress: StudentProgressSummary;
}

export interface StudentSaveRow {
  student_id: string;
  save_json: string;
  xp: number;
  gems: number;
  lessons_done: number;
  avg_wpm: number;
  avg_acc: number;
  minutes_played: number;
  current_stream: string;
  updated_at: string;
}

export interface SessionRow {
  token: string;
  role: string;
  user_id: string;
  expires_at: string;
}

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "keyloria.db");

declare global {
  var __keyloriaSqlite: DatabaseSync | undefined;
  var __keyloriaNeon: NeonQueryFunction<false, false> | undefined;
  var __keyloriaInitPromise: Promise<void> | undefined;
}

function getPostgresUrl(): string | undefined {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NEON_DATABASE_URL ||
    undefined
  );
}

export function isPostgresMode(): boolean {
  return Boolean(getPostgresUrl());
}

function toPlain<T>(row: unknown): T | undefined {
  return row && typeof row === "object"
    ? ({ ...(row as Record<string, unknown>) } as T)
    : undefined;
}

function toPlainList<T>(rows: unknown[]): T[] {
  return rows.map((row) => ({ ...(row as Record<string, unknown>) }) as T);
}

async function getSqlite(): Promise<DatabaseSync> {
  if (!globalThis.__keyloriaSqlite) {
    fs.mkdirSync(DB_DIR, { recursive: true });
    const mod = await import("node:sqlite");
    const db = new mod.DatabaseSync(DB_PATH);
    db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
    globalThis.__keyloriaSqlite = db;
  }
  return globalThis.__keyloriaSqlite;
}

function getNeon(): NeonQueryFunction<false, false> {
  if (!globalThis.__keyloriaNeon) {
    const url = getPostgresUrl();
    if (!url) throw new Error("DATABASE_URL is not configured");
    globalThis.__keyloriaNeon = neon(url);
  }
  return globalThis.__keyloriaNeon;
}

async function rawQuery<T = Record<string, unknown>>(
  pgSql: string,
  params: unknown[] = [],
): Promise<T[]> {
  if (isPostgresMode()) {
    const sql = getNeon();
    const rows = (await sql.query(pgSql, params)) as unknown[];
    return toPlainList<T>(rows);
  }
  const db = await getSqlite();
  const sqliteSql = pgSql.replace(/\$\d+/g, "?");
  const stmt = db.prepare(sqliteSql);
  const trimmed = sqliteSql.trim().toUpperCase();
  if (trimmed.startsWith("SELECT") || trimmed.includes("RETURNING")) {
    return toPlainList<T>(stmt.all(...params));
  }
  stmt.run(...params);
  return [];
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS teachers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS classes (
    id TEXT PRIMARY KEY,
    teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    grade_level TEXT NOT NULL DEFAULT 'Grade 3',
    focus_mode INTEGER NOT NULL DEFAULT 0,
    allow_math INTEGER NOT NULL DEFAULT 1,
    allow_spell INTEGER NOT NULL DEFAULT 1,
    assigned_lesson TEXT,
    class_spelling_words TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS students (
    id TEXT PRIMARY KEY,
    class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    first_name TEXT NOT NULL,
    avatar TEXT NOT NULL DEFAULT 'pop',
    secret_picture_id TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS student_saves (
    student_id TEXT PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
    save_json TEXT NOT NULL,
    xp INTEGER NOT NULL DEFAULT 0,
    gems INTEGER NOT NULL DEFAULT 0,
    lessons_done INTEGER NOT NULL DEFAULT 0,
    avg_wpm INTEGER NOT NULL DEFAULT 0,
    avg_acc INTEGER NOT NULL DEFAULT 0,
    minutes_played INTEGER NOT NULL DEFAULT 0,
    current_stream TEXT NOT NULL DEFAULT 'typing',
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    role TEXT NOT NULL,
    user_id TEXT NOT NULL,
    expires_at TEXT NOT NULL
  )`,
];

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, expected] = stored.split(":");
  if (!salt || !expected) return false;
  const actual = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expected, "hex");
  if (actual.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actual, expectedBuf);
}

async function initAndSeed() {
  for (const stmt of SCHEMA_STATEMENTS) {
    await rawQuery(stmt);
  }

  const countRows = await rawQuery<{ c: number | string }>(
    "SELECT COUNT(*) AS c FROM teachers",
  );
  const count = Number(countRows[0]?.c ?? 0);
  if (count === 0) {
    const now = new Date().toISOString();
    const teacherId = "tch_demo_1";
    const classId = "cls_demo_1";

    await rawQuery(
      `INSERT INTO teachers (id, name, email, password_hash, created_at)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (id) DO NOTHING`,
      [teacherId, "Ms. Clara", "demo@keyloria.local", hashPassword("keyloria123"), now],
    );

    await rawQuery(
      `INSERT INTO classes (id, teacher_id, name, code, grade_level, focus_mode, allow_math, allow_spell, created_at)
       VALUES ($1, $2, $3, $4, $5, 0, 1, 1, $6)
       ON CONFLICT (id) DO NOTHING`,
      [classId, teacherId, "Grade 3 Explorers", "DEMO01", "Grade 3", now],
    );

    const demoStudents = [
      { id: "stu_demo_mia", name: "Mia", avatar: "pop", pic: "star", xp: 140, gems: 18, lessons: 4, wpm: 24, acc: 94, mins: 16 },
      { id: "stu_demo_leo", name: "Leo", avatar: "rexo", pic: "rocket", xp: 95, gems: 12, lessons: 3, wpm: 19, acc: 91, mins: 12 },
      { id: "stu_demo_ava", name: "Ava", avatar: "juno", pic: "cat", xp: 210, gems: 26, lessons: 6, wpm: 28, acc: 97, mins: 22 },
      { id: "stu_demo_kai", name: "Kai", avatar: "ember", pic: "frog", xp: 50, gems: 8, lessons: 1, wpm: 15, acc: 89, mins: 6 },
    ];

    for (const s of demoStudents) {
      await rawQuery(
        `INSERT INTO students (id, class_id, first_name, avatar, secret_picture_id, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO NOTHING`,
        [s.id, classId, s.name, s.avatar, s.pic, now],
      );
      const initialSave = JSON.stringify({
        name: s.name,
        hero: s.avatar,
        xp: s.xp,
        gems: s.gems,
        best: {},
        cards: {},
        owned: [],
        equip: {},
        ks: {},
        set: { sound: true, voice: false, len: 1, hide: "show" },
        camp: false,
        badges: [],
        hist: [],
        time: s.mins * 60,
        rounds: s.lessons,
        egg: { day: "", w: 0 },
        skip: 0,
        placed: true,
        arc: { meteor: 0, race: 0, glitch: 0, gwin: 0 },
      });
      await rawQuery(
        `INSERT INTO student_saves (student_id, save_json, xp, gems, lessons_done, avg_wpm, avg_acc, minutes_played, current_stream, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'typing', $9)
         ON CONFLICT (student_id) DO NOTHING`,
        [s.id, initialSave, s.xp, s.gems, s.lessons, s.wpm, s.acc, s.mins, now],
      );
    }
  }
}

async function ensureReady() {
  if (!globalThis.__keyloriaInitPromise) {
    globalThis.__keyloriaInitPromise = initAndSeed().catch((err) => {
      globalThis.__keyloriaInitPromise = undefined;
      throw err;
    });
  }
  await globalThis.__keyloriaInitPromise;
}

async function query<T = Record<string, unknown>>(
  pgSql: string,
  params: unknown[] = [],
): Promise<T[]> {
  await ensureReady();
  return rawQuery<T>(pgSql, params);
}

export function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

export async function generateUniqueClassCode(): Promise<string> {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let attempt = 0; attempt < 25; attempt++) {
    let code = "";
    const bytes = crypto.randomBytes(6);
    for (let i = 0; i < 6; i++) {
      code += chars[bytes[i] % chars.length];
    }
    const existing = await query("SELECT id FROM classes WHERE code = $1", [code]);
    if (existing.length === 0) return code;
  }
  return `K${Date.now().toString(36).toUpperCase().slice(-5)}`;
}

/* ---------- Session queries ---------- */
export async function insertSessionRow(
  token: string,
  role: "teacher" | "student",
  userId: string,
  expiresAt: string,
): Promise<void> {
  await query("DELETE FROM sessions WHERE expires_at < $1", [new Date().toISOString()]);
  await query(
    "INSERT INTO sessions (token, role, user_id, expires_at) VALUES ($1, $2, $3, $4)",
    [token, role, userId, expiresAt],
  );
}

export async function getSessionRow(
  token: string,
  role: "teacher" | "student",
): Promise<SessionRow | undefined> {
  const rows = await query<SessionRow>(
    "SELECT token, role, user_id, expires_at FROM sessions WHERE token = $1 AND role = $2",
    [token, role],
  );
  return toPlain<SessionRow>(rows[0]);
}

export async function deleteSessionRow(token: string): Promise<void> {
  await query("DELETE FROM sessions WHERE token = $1", [token]);
}

/* ---------- Teacher queries ---------- */
export async function getTeacherByEmail(email: string): Promise<TeacherRow | undefined> {
  const rows = await query<TeacherRow>(
    "SELECT * FROM teachers WHERE lower(email) = lower($1)",
    [email.trim()],
  );
  return toPlain<TeacherRow>(rows[0]);
}

export async function getTeacherById(id: string): Promise<TeacherRow | undefined> {
  const rows = await query<TeacherRow>("SELECT * FROM teachers WHERE id = $1", [id]);
  return toPlain<TeacherRow>(rows[0]);
}

export async function createTeacher(
  name: string,
  email: string,
  password: string,
): Promise<TeacherRow> {
  const id = generateId("tch");
  const now = new Date().toISOString();
  const passwordHash = hashPassword(password);
  await query(
    "INSERT INTO teachers (id, name, email, password_hash, created_at) VALUES ($1, $2, $3, $4, $5)",
    [id, name.trim(), email.trim().toLowerCase(), passwordHash, now],
  );
  return (await getTeacherById(id))!;
}

/* ---------- Class queries ---------- */
export async function getClassesByTeacher(
  teacherId: string,
): Promise<Array<ClassRow & { student_count: number }>> {
  const rows = await query<ClassRow & { student_count: number | string }>(
    `SELECT c.*, COUNT(s.id) AS student_count
     FROM classes c
     LEFT JOIN students s ON s.class_id = c.id
     WHERE c.teacher_id = $1
     GROUP BY c.id
     ORDER BY c.created_at DESC`,
    [teacherId],
  );
  return rows.map((r) => ({
    ...r,
    focus_mode: Number(r.focus_mode),
    allow_math: Number(r.allow_math),
    allow_spell: Number(r.allow_spell),
    student_count: Number(r.student_count),
  }));
}

export async function getClassById(id: string): Promise<ClassRow | undefined> {
  const rows = await query<ClassRow>("SELECT * FROM classes WHERE id = $1", [id]);
  const r = toPlain<ClassRow>(rows[0]);
  if (!r) return undefined;
  return {
    ...r,
    focus_mode: Number(r.focus_mode),
    allow_math: Number(r.allow_math),
    allow_spell: Number(r.allow_spell),
  };
}

export async function getClassByCode(code: string): Promise<ClassRow | undefined> {
  const rows = await query<ClassRow>(
    "SELECT * FROM classes WHERE upper(code) = upper($1)",
    [code.trim()],
  );
  const r = toPlain<ClassRow>(rows[0]);
  if (!r) return undefined;
  return {
    ...r,
    focus_mode: Number(r.focus_mode),
    allow_math: Number(r.allow_math),
    allow_spell: Number(r.allow_spell),
  };
}

export async function createClass(
  teacherId: string,
  name: string,
  gradeLevel: string,
  customCode?: string,
): Promise<ClassRow> {
  const id = generateId("cls");
  const code = customCode?.trim()
    ? customCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8)
    : await generateUniqueClassCode();
  const finalCode =
    code.length >= 4 && !(await getClassByCode(code))
      ? code
      : await generateUniqueClassCode();
  const now = new Date().toISOString();
  await query(
    `INSERT INTO classes (id, teacher_id, name, code, grade_level, focus_mode, allow_math, allow_spell, created_at)
     VALUES ($1, $2, $3, $4, $5, 0, 1, 1, $6)`,
    [id, teacherId, name.trim(), finalCode, gradeLevel.trim() || "Grade 3", now],
  );
  return (await getClassById(id))!;
}

export async function updateClassSettings(
  classId: string,
  patch: {
    name?: string;
    grade_level?: string;
    focus_mode?: boolean;
    allow_math?: boolean;
    allow_spell?: boolean;
    assigned_lesson?: string | null;
    class_spelling_words?: string | null;
  },
): Promise<ClassRow | undefined> {
  const cur = await getClassById(classId);
  if (!cur) return undefined;
  await query(
    `UPDATE classes
     SET name = $1, grade_level = $2, focus_mode = $3, allow_math = $4, allow_spell = $5, assigned_lesson = $6, class_spelling_words = $7
     WHERE id = $8`,
    [
      patch.name !== undefined ? patch.name.trim() : cur.name,
      patch.grade_level !== undefined ? patch.grade_level.trim() : cur.grade_level,
      patch.focus_mode !== undefined ? (patch.focus_mode ? 1 : 0) : cur.focus_mode,
      patch.allow_math !== undefined ? (patch.allow_math ? 1 : 0) : cur.allow_math,
      patch.allow_spell !== undefined ? (patch.allow_spell ? 1 : 0) : cur.allow_spell,
      patch.assigned_lesson !== undefined ? patch.assigned_lesson : cur.assigned_lesson,
      patch.class_spelling_words !== undefined
        ? patch.class_spelling_words
        : cur.class_spelling_words,
      classId,
    ],
  );
  return getClassById(classId);
}

export async function deleteClass(classId: string): Promise<void> {
  await query("DELETE FROM classes WHERE id = $1", [classId]);
}

/* ---------- Student queries ---------- */
export async function getStudentsByClass(classId: string): Promise<StudentWithStats[]> {
  const classroom = await getClassById(classId);
  const rows = await query<StudentWithStats & { save_json?: string | null }>(
    `SELECT s.*,
            sv.save_json AS save_json,
            COALESCE(sv.xp, 0) AS xp,
            COALESCE(sv.gems, 0) AS gems,
            COALESCE(sv.lessons_done, 0) AS lessons_done,
            COALESCE(sv.avg_wpm, 0) AS avg_wpm,
            COALESCE(sv.avg_acc, 0) AS avg_acc,
            COALESCE(sv.minutes_played, 0) AS minutes_played,
            COALESCE(sv.current_stream, 'typing') AS current_stream,
            sv.updated_at AS updated_at
     FROM students s
     LEFT JOIN student_saves sv ON sv.student_id = s.id
     WHERE s.class_id = $1
     ORDER BY lower(s.first_name) ASC, s.created_at ASC`,
    [classId],
  );
  return rows.map((r) => {
    const progress = computeStudentProgress(
      r.save_json,
      classroom?.assigned_lesson,
      classroom?.class_spelling_words,
    );
    const { save_json: _ignored, ...rest } = r;
    void _ignored;
    return {
      ...rest,
      xp: Number(r.xp),
      gems: Number(r.gems),
      lessons_done: Number(r.lessons_done),
      avg_wpm: Number(r.avg_wpm),
      avg_acc: Number(r.avg_acc),
      minutes_played: Number(r.minutes_played),
      progress,
    };
  });
}

export async function getStudentById(id: string): Promise<StudentRow | undefined> {
  const rows = await query<StudentRow>("SELECT * FROM students WHERE id = $1", [id]);
  return toPlain<StudentRow>(rows[0]);
}

export async function addStudent(
  classId: string,
  firstName: string,
  avatar?: string,
  secretPictureId?: string,
): Promise<StudentRow> {
  const id = generateId("stu");
  const now = new Date().toISOString();
  const chosenAvatar = avatar || randomHeroAvatarId();
  const chosenPicture = secretPictureId || randomSecretPictureId();
  await query(
    "INSERT INTO students (id, class_id, first_name, avatar, secret_picture_id, created_at) VALUES ($1, $2, $3, $4, $5, $6)",
    [id, classId, firstName.trim(), chosenAvatar, chosenPicture, now],
  );

  const defaultSave = JSON.stringify({
    name: firstName.trim(),
    hero: chosenAvatar,
    xp: 0,
    gems: 0,
    best: {},
    cards: {},
    owned: [],
    equip: {},
    ks: {},
    set: { sound: true, voice: false, len: 1, hide: "show" },
    camp: false,
    badges: [],
    hist: [],
    time: 0,
    rounds: 0,
    egg: { day: "", w: 0 },
    skip: 0,
    placed: false,
    arc: { meteor: 0, race: 0, glitch: 0, gwin: 0 },
  });
  await query(
    `INSERT INTO student_saves (student_id, save_json, xp, gems, lessons_done, avg_wpm, avg_acc, minutes_played, current_stream, updated_at)
     VALUES ($1, $2, 0, 0, 0, 0, 0, 0, 'typing', $3)`,
    [id, defaultSave, now],
  );

  return (await getStudentById(id))!;
}

export async function updateStudent(
  studentId: string,
  patch: { first_name?: string; avatar?: string; secret_picture_id?: string },
): Promise<StudentRow | undefined> {
  const cur = await getStudentById(studentId);
  if (!cur) return undefined;
  await query(
    "UPDATE students SET first_name = $1, avatar = $2, secret_picture_id = $3 WHERE id = $4",
    [
      patch.first_name !== undefined ? patch.first_name.trim() : cur.first_name,
      patch.avatar !== undefined ? patch.avatar : cur.avatar,
      patch.secret_picture_id !== undefined ? patch.secret_picture_id : cur.secret_picture_id,
      studentId,
    ],
  );
  return getStudentById(studentId);
}

export async function deleteStudent(studentId: string): Promise<void> {
  await query("DELETE FROM students WHERE id = $1", [studentId]);
}

/* ---------- Student Save queries ---------- */
export async function getStudentSave(studentId: string): Promise<StudentSaveRow | undefined> {
  const rows = await query<StudentSaveRow>(
    "SELECT * FROM student_saves WHERE student_id = $1",
    [studentId],
  );
  const r = toPlain<StudentSaveRow>(rows[0]);
  if (!r) return undefined;
  return {
    ...r,
    xp: Number(r.xp),
    gems: Number(r.gems),
    lessons_done: Number(r.lessons_done),
    avg_wpm: Number(r.avg_wpm),
    avg_acc: Number(r.avg_acc),
    minutes_played: Number(r.minutes_played),
  };
}

export async function upsertStudentSave(
  studentId: string,
  payload: {
    save_json: string;
    xp: number;
    gems: number;
    lessons_done: number;
    avg_wpm: number;
    avg_acc: number;
    minutes_played: number;
    current_stream: string;
  },
): Promise<void> {
  const now = new Date().toISOString();
  await query(
    `INSERT INTO student_saves (student_id, save_json, xp, gems, lessons_done, avg_wpm, avg_acc, minutes_played, current_stream, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     ON CONFLICT (student_id) DO UPDATE SET
       save_json = excluded.save_json,
       xp = excluded.xp,
       gems = excluded.gems,
       lessons_done = excluded.lessons_done,
       avg_wpm = excluded.avg_wpm,
       avg_acc = excluded.avg_acc,
       minutes_played = excluded.minutes_played,
       current_stream = excluded.current_stream,
       updated_at = excluded.updated_at`,
    [
      studentId,
      payload.save_json,
      Math.max(0, Math.round(payload.xp)),
      Math.max(0, Math.round(payload.gems)),
      Math.max(0, Math.round(payload.lessons_done)),
      Math.max(0, Math.round(payload.avg_wpm)),
      Math.max(0, Math.min(100, Math.round(payload.avg_acc))),
      Math.max(0, Math.round(payload.minutes_played)),
      payload.current_stream || "typing",
      now,
    ],
  );
}
