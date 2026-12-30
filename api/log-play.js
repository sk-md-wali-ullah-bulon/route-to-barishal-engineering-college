import { upsertLog, send, fail, isIntIn, isStr, cleanFbLink } from "./_db.js";

// The owner's private play log (never shown in the game): every run
// reports itself here from start to finish.
export default async function handler(req, res) {
  if (req.method !== "POST") return fail(res, 405, "Method not allowed");
  const a = req.body ?? {};
  const fbLink = cleanFbLink(a.fbLink);
  if (
    !isStr(a.runId, 8, 64) ||
    !isStr(a.name, 1, 40) ||
    !["student", "guest", "cr"].includes(a.playerType) ||
    !(a.batch === null || isIntIn(a.batch, 1, 9)) ||
    !(a.dept === null || ["EEE", "CE"].includes(a.dept)) ||
    !isStr(a.charId, 1, 24) ||
    !["day", "night"].includes(a.mode) ||
    !["playing", "finished", "left"].includes(a.status) ||
    !(a.score === null || isIntIn(a.score, 0, 100000)) ||
    !(a.rank === null || isIntIn(a.rank, 1, 1000000)) ||
    !isIntIn(a.points, 0, 100000) ||
    !isIntIn(a.timeSeconds, 0, 36000) ||
    !isIntIn(a.takaLeft, 0, 10000) ||
    typeof a.stamps !== "string" || a.stamps.length > 40 ||
    typeof a.lastStop !== "string" || a.lastStop.length > 60 ||
    typeof a.summary !== "string" || a.summary.length > 4000 ||
    !isIntIn(a.carBumps, 0, 10000) ||
    !isIntIn(a.badHits, 0, 10000) ||
    !isIntIn(a.collects, 0, 10000) ||
    fbLink === undefined
  ) {
    return fail(res, 400, "Play log-এর তথ্য ঠিক নেই।");
  }
  try {
    await upsertLog({ ...a, name: a.name.trim(), fbLink });
    return send(res, 200, { ok: true });
  } catch {
    return fail(res, 500, "Play log save হয়নি।");
  }
}
