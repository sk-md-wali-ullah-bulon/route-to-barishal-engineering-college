import { insertScore, send, fail, isIntIn, isStr, cleanFbLink } from "./_db.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return fail(res, 405, "Method not allowed");
  const a = req.body ?? {};
  const fbLink = cleanFbLink(a.fbLink);
  if (
    !(a.runId === undefined || a.runId === null || isStr(a.runId, 1, 80)) ||
    !isStr(a.name, 1, 40) ||
    !["student", "guest", "cr"].includes(a.playerType) ||
    !(a.batch === null || isIntIn(a.batch, 1, 9)) ||
    !(a.dept === null || ["EEE", "CE"].includes(a.dept)) ||
    !["day", "night"].includes(a.mode) ||
    !isIntIn(a.score, 0, 100000) ||
    !isIntIn(a.timeSeconds, 1, 36000) ||
    !isIntIn(a.takaLeft, 0, 10000) ||
    fbLink === undefined
  ) {
    return fail(res, 400, "Score-এর তথ্য ঠিক নেই।");
  }
  if (a.playerType !== "guest" && (a.batch === null || a.dept === null)) {
    return fail(res, 400, "BEC student/CR হলে batch আর department লাগবে।");
  }
  try {
    const result = await insertScore({ ...a, name: a.name.trim(), fbLink });
    return send(res, 200, result);
  } catch {
    return fail(res, 500, "Score save হয়নি, আবার try করো।");
  }
}
