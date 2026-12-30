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
      CREATE TABLE IF NOT EXISTS visits (
        session_id TEXT PRIMARY KEY,
        visitor_id TEXT NOT NULL,
        name TEXT,
        fb_link TEXT,
        hits INTEGER NOT NULL DEFAULT 1,
        first_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        last_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      ALTER TABLE scores ADD COLUMN IF NOT EXISTS fb_link TEXT;
      ALTER TABLE scores ADD COLUMN IF NOT EXISTS run_id TEXT;
      CREATE UNIQUE INDEX IF NOT EXISTS scores_run_id_idx ON scores (run_id) WHERE run_id IS NOT NULL;
      ALTER TABLE comments ADD COLUMN IF NOT EXISTS fb_link TEXT;
      ALTER TABLE play_logs ADD COLUMN IF NOT EXISTS fb_link TEXT;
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
    globalThis.__becGameStore = { scores: [], comments: [], logs: new Map(), visits: new Map(), nextId: 1 };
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
      `INSERT INTO scores (run_id, name, player_type, batch, dept, mode, score, time_seconds, taka_left, fb_link)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       ON CONFLICT (run_id) WHERE run_id IS NOT NULL DO UPDATE SET
         name=EXCLUDED.name, player_type=EXCLUDED.player_type, batch=EXCLUDED.batch,
         dept=EXCLUDED.dept, mode=EXCLUDED.mode,
         score=GREATEST(scores.score, EXCLUDED.score),
         time_seconds=EXCLUDED.time_seconds, taka_left=EXCLUDED.taka_left,
         fb_link=COALESCE(EXCLUDED.fb_link, scores.fb_link)
       RETURNING id, score`,
      [a.runId ?? null, a.name, a.playerType, batch, dept, a.mode, a.score, a.timeSeconds, a.takaLeft, a.fbLink ?? null],
    );
    const id = rows[0].id;
    const rankRes = await query(
      "SELECT COUNT(*)::int AS n FROM scores WHERE score > $1 OR (score = $1 AND id < $2)",
      [rows[0].score, id],
    );
    return { id, rank: rankRes.rows[0].n + 1 };
  }
  const s = mem();
  let row = a.runId ? s.scores.find((r) => r.runId === a.runId) : null;
  if (row) {
    Object.assign(row, { name: a.name, playerType: a.playerType, batch, dept, mode: a.mode,
      score: Math.max(row.score, a.score), timeSeconds: a.timeSeconds, takaLeft: a.takaLeft,
      fbLink: a.fbLink ?? row.fbLink ?? null });
  } else {
    row = {
      id: s.nextId++, runId: a.runId ?? null, name: a.name, playerType: a.playerType, batch, dept,
      mode: a.mode, score: a.score, timeSeconds: a.timeSeconds,
      takaLeft: a.takaLeft, fbLink: a.fbLink ?? null, createdAt: new Date().toISOString(),
    };
    s.scores.push(row);
  }
  const rank = [...s.scores].sort((x, y) => y.score - x.score || y.id - x.id)
    .findIndex((r) => r.id === row.id) + 1;
  return { id: row.id, rank };
}

export async function insertComment(a) {
  if (dbMode() === "postgres") {
    const { rows } = await query(
      "INSERT INTO comments (name, message, score, fb_link) VALUES ($1,$2,$3,$4) RETURNING id",
      [a.name, a.message, a.score, a.fbLink ?? null],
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
      id: r.id, name: r.name, message: r.message, score: r.score ?? null, fbLink: r.fb_link ?? null,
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
         car_bumps, bad_hits, collects, updated_at, finished_at, fb_link)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,now(),$20,$21)
       ON CONFLICT (run_id) DO UPDATE SET
         name=EXCLUDED.name, player_type=EXCLUDED.player_type, batch=EXCLUDED.batch,
         dept=EXCLUDED.dept, char_id=EXCLUDED.char_id, mode=EXCLUDED.mode,
         status=EXCLUDED.status, score=EXCLUDED.score, rank=EXCLUDED.rank,
         points=EXCLUDED.points, time_seconds=EXCLUDED.time_seconds,
         taka_left=EXCLUDED.taka_left, stamps=EXCLUDED.stamps,
         last_stop=EXCLUDED.last_stop, summary=EXCLUDED.summary,
         car_bumps=EXCLUDED.car_bumps, bad_hits=EXCLUDED.bad_hits,
         collects=EXCLUDED.collects, updated_at=now(), finished_at=EXCLUDED.finished_at,
         fb_link=COALESCE(EXCLUDED.fb_link, play_logs.fb_link)`,
      [a.runId, a.name, a.playerType, batch, dept, a.charId, a.mode, a.status,
       a.score, a.rank, a.points, a.timeSeconds, a.takaLeft, a.stamps,
       a.lastStop, a.summary, a.carBumps, a.badHits, a.collects, finishedAt, a.fbLink ?? null],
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
  collects: r.collects, fbLink: r.fb_link ?? r.fbLink ?? null,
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


// ---- visitor counter (fully hidden in game; owner/Muse only) ----
// Persistent totals also mirrored to Abacus (free, no credentials) so the
// count survives serverless memory recycling when DATABASE_URL is absent.
const ABACUS_NS = "bec-survival-mission-owner-7f3k9";
async function abacus(action, key) {
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(`https://abacus.jasoncameron.dev/${action}/${ABACUS_NS}/${key}`, { signal: AbortSignal.timeout(6000) });
      const d = await r.json().catch(() => null);
      if (Number.isInteger(d?.value)) return d.value;
    } catch { /* retry once */ }
  }
  return null;
}
export async function recordVisit(a) {
  let isNewSession = false, isNewVisitor = false, totals;
  if (dbMode() === "postgres") {
    const prev = await query("SELECT session_id FROM visits WHERE session_id=$1", [a.sessionId]);
    isNewSession = prev.rows.length === 0;
    const prevV = await query("SELECT 1 FROM visits WHERE visitor_id=$1 LIMIT 1", [a.visitorId]);
    isNewVisitor = prevV.rows.length === 0;
    await query(
      `INSERT INTO visits (session_id, visitor_id, name, fb_link) VALUES ($1,$2,$3,$4)
       ON CONFLICT (session_id) DO UPDATE SET hits=visits.hits+1, last_at=now(),
         name=COALESCE(EXCLUDED.name, visits.name), fb_link=COALESCE(EXCLUDED.fb_link, visits.fb_link)`,
      [a.sessionId, a.visitorId, a.name ?? null, a.fbLink ?? null]);
    totals = await visitTotalsLocal();
  } else {
    const s = mem(); if (!s.visits) s.visits = new Map();
    isNewSession = !s.visits.has(a.sessionId);
    isNewVisitor = ![...s.visits.values()].some((v) => v.visitorId === a.visitorId);
    const prev = s.visits.get(a.sessionId);
    s.visits.set(a.sessionId, { sessionId: a.sessionId, visitorId: a.visitorId,
      name: a.name ?? prev?.name ?? null, fbLink: a.fbLink ?? prev?.fbLink ?? null,
      hits: (prev?.hits ?? 0) + 1,
      firstAt: prev?.firstAt ?? new Date().toISOString(), lastAt: new Date().toISOString() });
    totals = await visitTotalsLocal();
  }
  if (isNewSession) await abacus("hit","visits");
  if (isNewVisitor) await abacus("hit","unique");
  return { ...await visitTotals(), isNewSession, isNewVisitor };
}
async function visitTotalsLocal() {
  if (dbMode() === "postgres") {
    const { rows } = await query("SELECT COUNT(*)::int AS visits, COUNT(DISTINCT visitor_id)::int AS uniq FROM visits");
    return { visits: rows[0].visits, uniqueVisitors: rows[0].uniq };
  }
  const s = mem(); if (!s.visits) s.visits = new Map();
  return { visits: s.visits.size, uniqueVisitors: new Set([...s.visits.values()].map(v=>v.visitorId)).size };
}
export async function visitTotals() {
  const local = await visitTotalsLocal();
  const [av, au] = await Promise.all([abacus("get","visits"), abacus("get","unique")]);
  return { visits: Math.max(local.visits, av ?? 0), uniqueVisitors: Math.max(local.uniqueVisitors, au ?? 0),
    storage: dbMode(), persistentCounter: av !== null };
}
export async function listVisits(limit) {
  if (dbMode() === "postgres") {
    const { rows } = await query("SELECT * FROM visits ORDER BY last_at DESC LIMIT $1", [limit]);
    return rows.map(r=>({ sessionId:r.session_id, visitorId:r.visitor_id, name:r.name??"", fbLink:r.fb_link??"", hits:r.hits,
      firstAt:new Date(r.first_at).toISOString(), lastAt:new Date(r.last_at).toISOString() }));
  }
  const s=mem(); if(!s.visits) s.visits=new Map();
  return [...s.visits.values()].sort((a,b)=>b.lastAt.localeCompare(a.lastAt)).slice(0,limit)
    .map(v=>({...v, name:v.name??"", fbLink:v.fbLink??""}));
}
export async function ownerData(limit) {
  const [visits, totals, comments, sheet] = await Promise.all([
    listVisits(limit), visitTotals(), listComments(limit), playSheet(limit)]);
  // scores with fb_link (owner only; public leaderboard never exposes it)
  let scores;
  if (dbMode() === "postgres") {
    const { rows } = await query("SELECT * FROM scores ORDER BY score DESC, id DESC LIMIT $1", [limit]);
    scores = rows.map(r=>({...scoreOut(r), fbLink:r.fb_link??""}));
  } else {
    scores = [...mem().scores].sort((a,b)=>b.score-a.score||b.id-a.id).slice(0,limit)
      .map(r=>({...scoreOut(r), fbLink:r.fbLink??""}));
  }
  return { visits, totals, comments, logs: sheet.logs, scores };
}
export function cleanFbLink(v) {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v !== "string" || v.trim().length > 200) return undefined;
  let t = v.trim().replace(/\s+/g, "");
  if (/^[A-Za-z0-9.]{3,60}$/.test(t) && !t.includes(".")) t = `https://www.facebook.com/${t}`;
  else if (/^(www\.)?(facebook\.com|fb\.com|m\.facebook\.com)\//i.test(t)) t = `https://${t}`;
  if (!/^https:\/\/(www\.|m\.)?(facebook\.com|fb\.com)\/[A-Za-z0-9._\-/?=&%]+$/i.test(t)) return undefined;
  return t;
}

// ---- shared request helpers ----
export function isOwner(req) {
  const key = process.env.OWNER_KEY;
  return Boolean(key) && (req.headers["x-owner-key"] === key || req.query?.owner === key);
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
