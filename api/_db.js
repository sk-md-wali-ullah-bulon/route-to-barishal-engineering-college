// Shared data layer for the Vercel serverless API.
//
// Permanent storage: free Postgres (Supabase / Neon) via DATABASE_URL.
// Tables are created automatically on first use — no migration step.
// Graceful fallback: with no DATABASE_URL the game still runs and
// scores/comments/play logs live in temporary in-memory storage on the
// serverless instance (lost when the instance recycles). Set DATABASE_URL
// in Vercel env vars for permanent leaderboard/comments/play log.
import pg from "pg";

const { Pool } = pg;

let pool = null;
let tablesReady = null;

export function dbMode() {
  return process.env.DATABASE_URL ? "postgres" : "memory-fallback";
}

function getPool() {
  if (!pool) {
    const url = process.env.DATABASE_URL;
    const isLocal = /localhost|127\.0\.0\.1/.test(url);
    pool = new Pool({
      connectionString: url,
      max: 3,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
  }
  return pool;
}

async function ensureTables() {
  if (!tablesReady) {
    tablesReady = getPool().query(`
      CREATE TABLE IF NOT EXISTS scores (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        player_type TEXT NOT NULL,
        batch INTEGER,
        dept TEXT,
        mode TEXT NOT NULL,
        score INTEGER NOT NULL,
        time_seconds INTEGER NOT NULL,
        taka_left INTEGER NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS comments (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        message TEXT NOT NULL,
        score INTEGER,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS play_logs (
        run_id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        player_type TEXT NOT NULL,
        batch INTEGER,
        dept TEXT,
        char_id TEXT NOT NULL,
        mode TEXT NOT NULL,
        status TEXT NOT NULL,
        score INTEGER,
        rank INTEGER,
        points INTEGER NOT NULL,
        time_seconds INTEGER NOT NULL,
        taka_left INTEGER NOT NULL,
        stamps TEXT NOT NULL,
        last_stop TEXT NOT NULL,
        summary TEXT NOT NULL,
        car_bumps INTEGER NOT NULL,
        bad_hits INTEGER NOT NULL,
        collects INTEGER NOT NULL,
        started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        finished_at TIMESTAMPTZ
      );
    `);
  }
  return tablesReady;
}

async function query(text, params) {
  await ensureTables();
  return getPool().query(text, params);
}

// ---- in-memory fallback (only when DATABASE_URL is absent) ----
function mem() {
  if (!globalThis.__becGameStore) {
    globalThis.__becGameStore = { scores: [], comments: [], logs: new Map(), nextId: 1 };
  }
  return globalThis.__becGameStore;
}

const scoreOut = (r) => ({
  id: r.id,
  name: r.name,
  playerType: r.player_type ?? r.playerType,
  batch: r.batch ?? null,
  dept: r.dept ?? null,
  mode: r.mode,
  score: r.score,
  timeSeconds: r.time_seconds ?? r.timeSeconds,
  takaLeft: r.taka_left ?? r.takaLeft,
  createdAt: new Date(r.created_at ?? r.createdAt).toISOString(),
});

export async function listScores(limit) {
  if (dbMode() === "postgres") {
    const { rows } = await query(
      "SELECT * FROM scores ORDER BY score DESC, id DESC LIMIT $1",
      [limit],
    );
    return rows.map(scoreOut);
  }
  return [...mem().scores]
    .sort((a, b) => b.score - a.score || b.id - a.id)
    .slice(0, limit)
    .map(scoreOut);
}

export async function insertScore(a) {
  const batch = a.playerType !== "guest" ? a.batch : null;
  const dept = a.playerType !== "guest" ? a.dept : null;
  if (dbMode() === "postgres") {
    const { rows } = await query(
      `INSERT INTO scores (name, player_type, batch, dept, mode, score, time_seconds, taka_left)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
      [a.name, a.playerType, batch, dept, a.mode, a.score, a.timeSeconds, a.takaLeft],
    );
    const id = rows[0].id;
    const rankRes = await query(
      "SELECT COUNT(*)::int AS n FROM scores WHERE score > $1 OR (score = $1 AND id < $2)",
      [a.score, id],
    );
    return { id, rank: rankRes.rows[0].n + 1 };
  }
  const s = mem();
  const row = {
    id: s.nextId++, name: a.name, playerType: a.playerType, batch, dept,
    mode: a.mode, score: a.score, timeSeconds: a.timeSeconds,
    takaLeft: a.takaLeft, createdAt: new Date().toISOString(),
  };
  s.scores.push(row);
  const rank = [...s.scores].sort((x, y) => y.score - x.score || y.id - x.id)
    .findIndex((r) => r.id === row.id) + 1;
  return { id: row.id, rank };
}

export async function insertComment(a) {
  if (dbMode() === "postgres") {
    const { rows } = await query(
      "INSERT INTO comments (name, message, score) VALUES ($1,$2,$3) RETURNING id",
      [a.name, a.message, a.score],
    );
    return { id: rows[0].id };
  }
  const s = mem();
  const row = { id: s.nextId++, ...a, createdAt: new Date().toISOString() };
  s.comments.push(row);
  return { id: row.id };
}

export async function listComments(limit) {
  if (dbMode() === "postgres") {
    const { rows } = await query(
      "SELECT * FROM comments ORDER BY id DESC LIMIT $1",
      [limit],
    );
    return rows.map((r) => ({
      id: r.id, name: r.name, message: r.message, score: r.score ?? null,
      createdAt: new Date(r.created_at).toISOString(),
    }));
  }
  return [...mem().comments].sort((a, b) => b.id - a.id).slice(0, limit);
}

export async function deleteComment(id) {
  if (dbMode() === "postgres") {
    await query("DELETE FROM comments WHERE id = $1", [id]);
    return;
  }
  const s = mem();
  s.comments = s.comments.filter((c) => c.id !== id);
}

export async function upsertLog(a) {
  const batch = a.playerType !== "guest" ? a.batch : null;
  const dept = a.playerType !== "guest" ? a.dept : null;
  const finishedAt = a.status === "finished" ? new Date() : null;
  if (dbMode() === "postgres") {
    await query(
      `INSERT INTO play_logs (run_id, name, player_type, batch, dept, char_id, mode, status,
         score, rank, points, time_seconds, taka_left, stamps, last_stop, summary,
         car_bumps, bad_hits, collects, updated_at, finished_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,now(),$20)
       ON CONFLICT (run_id) DO UPDATE SET
         name=EXCLUDED.name, player_type=EXCLUDED.player_type, batch=EXCLUDED.batch,
         dept=EXCLUDED.dept, char_id=EXCLUDED.char_id, mode=EXCLUDED.mode,
         status=EXCLUDED.status, score=EXCLUDED.score, rank=EXCLUDED.rank,
         points=EXCLUDED.points, time_seconds=EXCLUDED.time_seconds,
         taka_left=EXCLUDED.taka_left, stamps=EXCLUDED.stamps,
         last_stop=EXCLUDED.last_stop, summary=EXCLUDED.summary,
         car_bumps=EXCLUDED.car_bumps, bad_hits=EXCLUDED.bad_hits,
         collects=EXCLUDED.collects, updated_at=now(), finished_at=EXCLUDED.finished_at`,
      [a.runId, a.name, a.playerType, batch, dept, a.charId, a.mode, a.status,
       a.score, a.rank, a.points, a.timeSeconds, a.takaLeft, a.stamps,
       a.lastStop, a.summary, a.carBumps, a.badHits, a.collects, finishedAt],
    );
    return;
  }
  const s = mem();
  const prev = s.logs.get(a.runId);
  s.logs.set(a.runId, {
    ...a, batch, dept,
    startedAt: prev?.startedAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    finishedAt: finishedAt ? finishedAt.toISOString() : null,
  });
}

const logOut = (r) => ({
  runId: r.run_id ?? r.runId,
  name: r.name,
  playerType: r.player_type ?? r.playerType,
  batch: r.batch ?? null,
  dept: r.dept ?? null,
  charId: r.char_id ?? r.charId,
  mode: r.mode,
  status: r.status,
  score: r.score ?? null,
  rank: r.rank ?? null,
  points: r.points,
  timeSeconds: r.time_seconds ?? r.timeSeconds,
  takaLeft: r.taka_left ?? r.takaLeft,
  stamps: r.stamps,
  lastStop: r.last_stop ?? r.lastStop,
  summary: r.summary,
  carBumps: r.car_bumps ?? r.carBumps,
  badHits: r.bad_hits ?? r.badHits,
  collects: r.collects,
  startedAt: new Date(r.started_at ?? r.startedAt).toISOString(),
  updatedAt: new Date(r.updated_at ?? r.updatedAt).toISOString(),
  finishedAt: (r.finished_at ?? r.finishedAt)
    ? new Date(r.finished_at ?? r.finishedAt).toISOString()
    : null,
});

export async function playSheet(limit) {
  if (dbMode() === "postgres") {
    const logs = await query(
      "SELECT * FROM play_logs ORDER BY updated_at DESC LIMIT $1",
      [limit],
    );
    return { logs: logs.rows.map(logOut), scores: await listScores(limit) };
  }
  const logs = [...mem().logs.values()]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, limit)
    .map(logOut);
  return { logs, scores: await listScores(limit) };
}

// ---- shared request helpers ----
export function isOwner(req) {
  const key = process.env.OWNER_KEY;
  return Boolean(key) && req.headers["x-owner-key"] === key;
}

export function send(res, status, body) {
  res.status(status).json(body);
}

export function fail(res, status, message) {
  send(res, status, { error: message });
}

export function clampLimit(raw, def, max) {
  const n = Number.parseInt(String(raw ?? ""), 10);
  if (!Number.isFinite(n) || n <= 0) return def;
  return Math.min(n, max);
}

export const isIntIn = (v, min, max) =>
  Number.isInteger(v) && v >= min && v <= max;
export const isStr = (v, min, max) =>
  typeof v === "string" && v.trim().length >= min && v.trim().length <= max;
