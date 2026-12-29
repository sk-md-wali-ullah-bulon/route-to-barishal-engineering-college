import { dbMode, send } from "./_db.js";

export default function handler(req, res) {
  return send(res, 200, {
    ok: true,
    game: "Route to Barishal Engineering College",
    database: dbMode(),
    ownerKeyConfigured: Boolean(process.env.OWNER_KEY),
  });
}
