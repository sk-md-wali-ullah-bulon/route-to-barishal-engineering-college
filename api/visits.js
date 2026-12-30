import { recordVisit, visitTotals, send, fail, isStr, cleanFbLink } from "./_db.js";
// Hidden visitor counter: game POSTs once per session, nothing is shown
// in the game. GET returns totals only (numbers) so owner/Muse can check.
export default async function handler(req, res) {
  try {
    if (req.method === "GET") return send(res, 200, await visitTotals());
    if (req.method !== "POST") return fail(res, 405, "Method not allowed");
    const a = req.body ?? {};
    const fbLink = cleanFbLink(a.fbLink);
    if (!isStr(a.sessionId, 8, 80) || !isStr(a.visitorId, 8, 80) ||
        !(a.name == null || isStr(a.name, 1, 40)) || fbLink === undefined) {
      return fail(res, 400, "Visit তথ্য ঠিক নেই।");
    }
    return send(res, 200, await recordVisit({ sessionId:a.sessionId, visitorId:a.visitorId,
      name:a.name?.trim() ?? null, fbLink }));
  } catch { return fail(res, 500, "Counter save হয়নি।"); }
}
