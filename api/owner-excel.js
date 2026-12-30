import { ownerData, isOwner, clampLimit, fail } from "./_db.js";
// Owner-only Excel download (never linked/shown in the game).
// Muse/owner fetch: curl -H "x-owner-key: KEY" -o bec-owner.xls \
//   https://route-to-barishal-engineering-colle.vercel.app/api/owner-excel
const esc = (v) => String(v ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
function sheet(name, headers, rows) {
  const head = headers.map(h=>`<Cell><Data ss:Type="String">${esc(h)}</Data></Cell>`).join("");
  const body = rows.map(r=>"<Row>"+r.map(v=>`<Cell><Data ss:Type="${typeof v==="number"?"Number":"String"}">${esc(v)}</Data></Cell>`).join("")+"</Row>").join("");
  return `<Worksheet ss:Name="${esc(name)}"><Table><Row>${head}</Row>${body}</Table></Worksheet>`;
}
export default async function handler(req, res) {
  if (req.method !== "GET") return fail(res, 405, "Method not allowed");
  if (!isOwner(req)) return fail(res, 401, "Owner key লাগবে।");
  try {
    const d = await ownerData(clampLimit(req.query.limit, 2000, 5000));
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
${sheet("Summary", ["Metric","Value"], [["Total visits (sessions)",d.totals.visits],["Unique visitors",d.totals.uniqueVisitors],["Storage",d.totals.storage],["Generated (UTC)",new Date().toISOString()]])}
${sheet("Visits", ["Name","Hits","First visit","Last visit","Session","Visitor"],
  d.visits.map(v=>[v.name,v.hits,v.firstAt,v.lastAt,v.sessionId,v.visitorId]))}
${sheet("Leaderboard", ["Rank","Name","Type","Batch","Dept","Mode","Score","Time (s)","Taka left","Date"],
  d.scores.map((s,i)=>[i+1,s.name,s.playerType,s.batch??"",s.dept??"",s.mode,s.score,s.timeSeconds,s.takaLeft,s.createdAt]))}
${sheet("Comments", ["Name","Comment","Score","Date"],
  d.comments.map(c=>[c.name,c.message,c.score??"",c.createdAt]))}
${sheet("PlayLog", ["Name","Type","Batch","Dept","Mode","Status","Score","Rank","Points","Time (s)","Taka left","Last stop","Summary","Started","Updated","Finished"],
  d.logs.map(l=>[l.name,l.playerType,l.batch??"",l.dept??"",l.mode,l.status,l.score??"",l.rank??"",l.points,l.timeSeconds,l.takaLeft,l.lastStop,l.summary,l.startedAt,l.updatedAt,l.finishedAt??""]))}
</Workbook>`;
    res.setHeader("Content-Type", "application/vnd.ms-excel; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="bec-survival-owner.xls"');
    return res.status(200).send(xml);
  } catch { return fail(res, 500, "Excel তৈরি হয়নি।"); }
}
