// Standalone API client for the Vercel build: talks to the serverless
// functions in /api (leaderboard, scores, private comments, play log).
// Same method names/shapes the game used in the Muse space, so App.tsx
// needed no logic changes.

export interface ScoreRow {
  id: number;
  name: string;
  playerType: "student" | "guest" | "cr";
  batch: number | null;
  dept: "EEE" | "CE" | null;
  mode: "day" | "night";
  score: number;
  timeSeconds: number;
  takaLeft: number;
  createdAt: string;
}

export interface CommentRow {
  id: number;
  name: string;
  message: string;
  score: number | null;
  fbLink?: string | null;
  createdAt: string;
}

export interface PlayLogRow {
  runId: string;
  name: string;
  playerType: "student" | "guest" | "cr";
  batch: number | null;
  dept: "EEE" | "CE" | null;
  charId: string;
  mode: "day" | "night";
  status: "playing" | "finished" | "left";
  score: number | null;
  rank: number | null;
  points: number;
  timeSeconds: number;
  takaLeft: number;
  stamps: string;
  lastStop: string;
  summary: string;
  carBumps: number;
  badHits: number;
  collects: number;
  fbLink?: string | null;
  startedAt: string;
  updatedAt: string;
  finishedAt: string | null;
}

let ownerKey = "";
export function setOwnerKey(key: string) {
  ownerKey = key;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(ownerKey ? { "x-owner-key": ownerKey } : {}),
      ...(init?.headers ?? {}),
    },
  });
  const data = (await res.json().catch(() => null)) as
    | (T & { error?: string })
    | null;
  if (!res.ok) {
    throw new Error(data?.error ?? "Server-এ সমস্যা হয়েছে, আবার try করো।");
  }
  return data as T;
}

export const api = {
  recordVisit: (args: { sessionId: string; visitorId: string; name?: string | null; fbLink?: string | null }) =>
    request<{ visits: number; uniqueVisitors: number }>("/api/visits", {
      method: "POST", body: JSON.stringify(args),
    }),

  getLeaderboard: (args: { limit: number }) =>
    request<{ scores: ScoreRow[] }>(`/api/leaderboard?limit=${args.limit}`),

  submitScore: (args: {
    runId?: string;
    name: string;
    playerType: "student" | "guest" | "cr";
    batch: number | null;
    dept: "EEE" | "CE" | null;
    mode: "day" | "night";
    score: number;
    timeSeconds: number;
    takaLeft: number;
    fbLink?: string | null;
  }) =>
    request<{ id: number; rank: number }>("/api/submit-score", {
      method: "POST",
      body: JSON.stringify(args),
    }),

  submitComment: (args: { name: string; message: string; score: number | null; fbLink?: string | null }) =>
    request<{ id: number }>("/api/comments", {
      method: "POST",
      body: JSON.stringify(args),
    }),

  listComments: (args: { limit: number }) =>
    request<{ authorized: boolean; comments: CommentRow[] }>(
      `/api/comments?limit=${args.limit}`,
    ),

  deleteComment: (args: { id: number }) =>
    request<{ ok: boolean }>(`/api/comments?id=${args.id}`, { method: "DELETE" }),

  logPlay: (args: {
    runId: string;
    name: string;
    playerType: "student" | "guest" | "cr";
    batch: number | null;
    dept: "EEE" | "CE" | null;
    charId: string;
    mode: "day" | "night";
    status: "playing" | "finished" | "left";
    score: number | null;
    rank: number | null;
    points: number;
    timeSeconds: number;
    takaLeft: number;
    stamps: string;
    lastStop: string;
    summary: string;
    carBumps: number;
    badHits: number;
    collects: number;
    fbLink?: string | null;
  }) =>
    request<{ ok: boolean }>("/api/log-play", {
      method: "POST",
      body: JSON.stringify(args),
    }),

  getPlaySheet: (args: { limit: number }) =>
    request<{ authorized: boolean; logs: PlayLogRow[]; scores: ScoreRow[] }>(
      `/api/play-sheet?limit=${args.limit}`,
    ),
};
