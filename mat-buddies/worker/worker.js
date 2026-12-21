// Mat Buddies save service (Cloudflare Worker + KV binding "KV").
// GET  /state  -> the whole schedule
// POST /event  -> apply one tap, return the whole schedule
const SEED = "https://raw.githubusercontent.com/cory-harelson/chess-trainer/main/mat-buddies/state.json";
const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat"];
const HS = ["mon", "wed", "fri"];
const CORS = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type" };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json", "cache-control": "no-store" } });

async function load(env) {
  let st = await env.KV.get("state", "json");
  if (!st) {
    const r = await fetch(SEED, { cf: { cacheTtl: 0 } });
    st = r.ok ? await r.json() : null;
    if (!st || !Array.isArray(st.roster)) st = { roster: [{ id: "max", name: "Max" }, { id: "moose", name: "Moose" }, { id: "jacob", name: "Jacob" }], weeks: {} };
    delete st.seen; delete st.lastTime;
    await env.KV.put("state", JSON.stringify(st));
  }
  if (!st.weeks) st.weeks = {};
  return st;
}

function apply(st, e) {
  if (!e || typeof e !== "object") return false;
  if (e.t === "set" && /^\d{4}-\d{2}-\d{2}$/.test(e.week) && DAYS.includes(e.day) && typeof e.kid === "string" && st.roster.some((k) => k.id === e.kid)
      && (["k", "a", "x"].includes(e.f) || (e.f === "h" && HS.includes(e.day)))) {
    const dd = ((st.weeks[e.week] ||= {})[e.kid] ||= {})[e.day] ||= {};
    dd[e.f] = !!e.v;
    if (e.v && e.f === "x") { dd.k = false; dd.a = false; dd.h = false; }
    else if (e.v) dd.x = false;
    return true;
  }
  if (e.t === "addkid" && typeof e.name === "string") {
    const name = e.name.replace(/[<>]/g, "").trim().slice(0, 24);
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
    if (!id || st.roster.some((k) => k.id === id) || st.roster.length >= 20) return false;
    st.roster.push({ id, name });
    return true;
  }
  return false;
}

export default {
  async fetch(req, env) {
    const p = new URL(req.url).pathname;
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (p === "/state" && req.method === "GET") return json(await load(env));
    if (p === "/event" && req.method === "POST") {
      let e; try { e = JSON.parse(await req.text()); } catch { return json({ error: "bad body" }, 400); }
      const st = await load(env);
      if (!apply(st, e)) return json({ error: "not saved", state: st }, 400);
      const cutoff = new Date(Date.now() - 180 * 864e5).toISOString().slice(0, 10);
      for (const w of Object.keys(st.weeks)) if (w < cutoff) delete st.weeks[w];
      await env.KV.put("state", JSON.stringify(st));
      return json(st);
    }
    return json({ ok: true, app: "mat-buddies" }, p === "/" ? 200 : 404);
  },
};
