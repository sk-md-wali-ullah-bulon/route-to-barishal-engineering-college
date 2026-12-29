import { playSheet, isOwner, clampLimit, send, fail } from "./_db.js";

// Owner-only: every recorded run + the full leaderboard.
export default async function handler(req, res) {
  if (req.method !== "GET") return fail(res, 405, "Method not allowed");
  if (!isOwner(req)) return send(res, 200, { authorized: false, logs: [], scores: [] });
  try {
    const sheet = await playSheet(clampLimit(req.query.limit, 100, 2000));
    return send(res, 200, { authorized: true, ...sheet });
  } catch {
    return fail(res, 500, "Play sheet লোড হয়নি।");
  }
}
