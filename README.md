# Route to Barishal Engineering College — Vercel version 🎮

পুরো game-টাই এখানে আছে, একটা feature-ও কমানো হয়নি: 3D Premium + Side/Back/Front view,
সব voice clip আর sound effect, ১০টা life line, Honey Nut, জোরে টান boost, Low/Medium/Hard
format, save progress, daily challenge, character shop, leaderboard, private comment inbox,
owner-এর private play log — আর Google Drive upload button-ও ফিরে এসেছে
(📤 campus-এর ছবি/ভিডিও upload form)।

This is the complete standalone build of the game for native Vercel hosting.
No Muse runtime is needed: the client is a Vite + React app and the backend
is Vercel serverless functions in `api/`.

## Deploy steps (Vercel-এ তোলা)

1. এই folder-টা GitHub repo-তে push করো (নতুন repo হলেও চলবে)।
2. [vercel.com](https://vercel.com) → **Add New → Project** → ওই GitHub repo import করো।
   Framework preset নিজে থেকেই **Vite** ধরবে (`vercel.json` দেওয়া আছে)। Deploy দাও।
3. Leaderboard / comment / play log permanent রাখতে free Postgres লাগবে (নিচে দেখো)।
   Database ছাড়াও game চলবে, কিন্তু score/comment temporary memory-তে থাকবে —
   server restart হলেই মুছে যাবে। তাই database বসানোই ভালো।
4. Vercel project → **Settings → Environment Variables**-এ দুইটা variable বসাও:
   - `DATABASE_URL` — Supabase/Neon-এর connection string
   - `OWNER_KEY` — নিজের গোপন secret key (comment inbox খোলার জন্য)
5. আবার **Deploy** (Redeploy) দাও, যাতে env var গুলো চালু হয়।
6. Check: `https://your-game.vercel.app/api/health` খুললে
   `{"ok":true,"database":"postgres","ownerKeyConfigured":true}` দেখাবে।

এরপর code বদলাতে চাইলে GitHub-এ push দিলেই Vercel auto deploy হবে।
Muse থেকে বললেই code edit করে push করে দেওয়া যাবে।

## Free database (Supabase অথবা Neon — যেকোনো একটা)

**Supabase (free):** [supabase.com](https://supabase.com) → New project →
Project Settings → Database → **Connection string → URI** (Transaction pooler,
port `6543`) copy করে `DATABASE_URL`-এ বসাও। Password-টা নিজের দেওয়া database password।

**Neon (free):** [neon.tech](https://neon.tech) → New project → **Connection string**
(pooled) copy করে `DATABASE_URL`-এ বসাও।

Table (`scores`, `comments`, `play_logs`) নিজে নিজেই তৈরি হয়ে যাবে —
আলাদা করে কিছু বানাতে হবে না।

## Owner inbox + play log (শুধু তুমি দেখবে)

- `OWNER_KEY` env var-এ একটা লম্বা গোপন key বসাও।
- একবার game-টা এইভাবে খোলো: `https://your-game.vercel.app/?owner=তোমার-key`
  ওই device-এ private comment inbox unlock হয়ে যাবে (home page-এর নিচে 🔒 section)।
- Play log (কে খেললো, কী করলো) দেখতে:
  `curl -H "x-owner-key: তোমার-key" "https://your-game.vercel.app/api/play-sheet?limit=100"`
  অথবা Muse-কে বললেই এখান থেকে check করে জানিয়ে দেবে।
- Key-টা কাউকে দিও না — key থাকলেই comment inbox আর play log দেখা যায়।

## Google Drive upload

Game শেষে comment box-এ আর home page-এর footer-এ
**📤 Google Drive-এ campus-এর ছবি/ভিডিও upload করো** button আছে —
player-রা form-এ ছবি/ভিডিও upload করলে সরাসরি তোমার Drive-এ যাবে।
Messenger/Facebook button-ও আগের মতোই আছে।

## Local-এ চালানো

```bash
npm install
npm run dev        # http://localhost:5173 (API ছাড়া game চলবে, leaderboard খালি থাকবে)
npm run build      # production build -> dist/
```

API সহ local test করতে চাইলে `npx vercel dev` চালাও (`.env.local`-এ
`DATABASE_URL` আর `OWNER_KEY` বসিয়ে, `.env.example` দেখো)।

## Structure

- `src/App.tsx` — পুরো game (সব view, voice, modal, shop, daily challenge, save)
- `src/game3d.ts` — 3D Premium renderer (three.js)
- `src/assets/voice/` — ৪৬টা recorded voice clip · `src/assets/sfx/` — real sound effect
- `src/api.ts` — serverless API client
- `api/leaderboard.js` · `api/submit-score.js` — leaderboard
- `api/comments.js` — private comment (পাঠানো সবার, পড়া শুধু owner)
- `api/log-play.js` · `api/play-sheet.js` — owner-এর private play log
- `api/health.js` — database/env ঠিক আছে কিনা check
- `api/_db.js` — Postgres (DATABASE_URL) + memory fallback

Game made by **Sk. Md. Wali Ullah Bulon** — Batch 04, EEE, Barishal Engineering College.

## Hidden visitor counter + owner Excel (game-এ দেখা যাবে না)

- Counter/Excel game-এর ভিতরে কোথাও show হয় না — পুরা hidden, শুধু owner-এর জন্য।
- মোট visit check: `curl https://route-to-barishal-engineering-colle.vercel.app/api/visits`
- Excel download (Visits/Leaderboard/Comments/PlayLog sheet):
  `curl -H "x-owner-key: তোমার-OWNER_KEY" -o bec-survival-owner.xls https://route-to-barishal-engineering-colle.vercel.app/api/owner-excel`
  অথবা Muse-কে বললেই fetch করে Excel পাঠিয়ে দেবে।
- এর জন্য Vercel env-এ `OWNER_KEY` বসানো থাকতে হবে (আর permanent data-র জন্য `DATABASE_URL`)।
  Database না থাকলে visit total Abacus free counter-এ persistent থাকে, কিন্তু
  নাম/comment/play-log memory fallback-এ temporary (instance recycle হলে মুছে যেতে পারে)।
