import {
  insertComment, listComments, deleteComment,
  isOwner, clampLimit, send, fail, isIntIn, isStr, cleanFbLink,
} from "./_db.js";

// Private text comments to the owner: anyone can send, only the owner
// (x-owner-key header matching OWNER_KEY) can read or delete.
export default async function handler(req, res) {
  try {
    if (req.method === "POST") {
      const a = req.body ?? {};
      const fbLink = cleanFbLink(a.fbLink);
      if (
        !isStr(a.name, 1, 40) ||
        !isStr(a.message, 1, 20000) ||
        !(a.score === null || a.score === undefined || isIntIn(a.score, 0, 100000)) ||
        fbLink === undefined
      ) {
        return fail(res, 400, "Comment-এর তথ্য ঠিক নেই।");
      }
      const words = a.message.trim().split(/\s+/).filter(Boolean).length;
      if (words > 2000) {
        return fail(res, 400, "Comment 2000 words-এর বেশি হয়ে গেছে! একটু ছোট করে লেখো।");
      }
      const result = await insertComment({
        name: a.name.trim(),
        message: a.message.trim(),
        score: a.score ?? null, fbLink,
      });
      return send(res, 200, result);
    }
    if (req.method === "GET") {
      if (!isOwner(req)) return send(res, 200, { authorized: false, comments: [] });
      const comments = await listComments(clampLimit(req.query.limit, 50, 100));
      return send(res, 200, { authorized: true, comments });
    }
    if (req.method === "DELETE") {
      if (!isOwner(req)) return send(res, 200, { ok: false });
      const id = Number.parseInt(String(req.query.id ?? ""), 10);
      if (!Number.isInteger(id) || id <= 0) return fail(res, 400, "Comment id ঠিক নেই।");
      await deleteComment(id);
      return send(res, 200, { ok: true });
    }
    return fail(res, 405, "Method not allowed");
  } catch {
    return fail(res, 500, "Comment পাঠানো হয়নি, আবার try করো।");
  }
}
