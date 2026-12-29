import { listScores, clampLimit, send, fail } from "./_db.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return fail(res, 405, "Method not allowed");
  try {
    const scores = await listScores(clampLimit(req.query.limit, 20, 50));
    return send(res, 200, { scores });
  } catch {
    return fail(res, 500, "Leaderboard লোড হয়নি, আবার try করো।");
  }
}
