import { NextResponse } from "next/server";

interface RacePlayer {
  pid: string;
  name: string;
  look: unknown;
  pos: number;
  wpm: number;
  acc: number;
  fin: number;
}

interface RaceRoom {
  code: string;
  host: string;
  lv: string;
  text: string;
  state: "wait" | "run";
  startAt: number;
  players: RacePlayer[];
  createdAt: number;
}

declare global {
  var __keyloriaRaces: Map<string, RaceRoom> | undefined;
}

const rooms = globalThis.__keyloriaRaces ?? new Map<string, RaceRoom>();
globalThis.__keyloriaRaces = rooms;

const RACE_TEXTS = [
  "Bees make honey and dance to tell other bees where flowers grow.",
  "Octopuses have three hearts and can change colors in less than a second.",
  "The sun is a giant star that lights up every planet in our solar system.",
  "Owls can turn their heads almost all the way around to spot prey at night.",
];

function makeCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 5; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const a = body.a;

    if (a === "make") {
      const code = makeCode();
      const text = RACE_TEXTS[Math.floor(Math.random() * RACE_TEXTS.length)];
      const room: RaceRoom = {
        code,
        host: body.pid,
        lv: body.lv || "easy",
        text,
        state: "wait",
        startAt: 0,
        players: body.spectate
          ? []
          : [{ pid: body.pid, name: body.name || "Player", look: body.look || {}, pos: 0, wpm: 0, acc: 100, fin: 0 }],
        createdAt: Date.now(),
      };
      rooms.set(code, room);
      return NextResponse.json({ ...room, me: body.pid, now: Date.now() });
    }

    const code = String(body.room || "").trim().toUpperCase();
    const room = rooms.get(code);
    if (!room) return NextResponse.json({ error: "Race room not found" }, { status: 404 });

    if (a === "join") {
      if (!room.players.some((p) => p.pid === body.pid)) {
        room.players.push({
          pid: body.pid,
          name: body.name || "Player",
          look: body.look || {},
          pos: 0,
          wpm: 0,
          acc: 100,
          fin: 0,
        });
      }
      return NextResponse.json({ ...room, me: body.pid, now: Date.now() });
    }

    if (a === "start") {
      room.state = "run";
      room.startAt = Date.now() + 3000;
      return NextResponse.json({ ...room, me: body.pid, now: Date.now() });
    }

    if (a === "rematch") {
      room.state = "wait";
      room.startAt = 0;
      room.text = RACE_TEXTS[Math.floor(Math.random() * RACE_TEXTS.length)];
      room.players.forEach((p) => {
        p.pos = 0;
        p.wpm = 0;
        p.fin = 0;
      });
      return NextResponse.json({ ...room, me: body.pid, now: Date.now() });
    }

    if (a === "tick") {
      const p = room.players.find((x) => x.pid === body.pid);
      if (p) {
        p.pos = Number(body.pos) || 0;
        p.wpm = Number(body.wpm) || 0;
        p.acc = Number(body.acc) || 100;
        if (body.fin) p.fin = Number(body.fin);
      }
      return NextResponse.json({ ...room, me: body.pid, now: Date.now() });
    }

    return NextResponse.json({ ...room, me: body.pid, now: Date.now() });
  } catch {
    return NextResponse.json({ error: "Race error" }, { status: 400 });
  }
}
