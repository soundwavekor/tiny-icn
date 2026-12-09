// Tiny ICN live relay (Cloudflare Worker).
// GET /korea → current aircraft over South Korea from the OpenSky Network, as {t, s:[[icao24, callsign, country, lon, lat, alt_m, on_ground, speed_ms, track, vrate_ms], ...]}.
// One OpenSky call (1 credit, bbox under 25 sq deg) is shared by every visitor for CACHE_S seconds,
// so a registered account (4,000 credits a day) is never used more than once per CACHE_S.
// Secrets (Settings → Variables and Secrets): OPENSKY_CLIENT_ID, OPENSKY_CLIENT_SECRET. Without them it calls OpenSky anonymously.
const BBOX = 'lamin=33.1&lomin=125.8&lamax=38.6&lomax=130.3';
const CACHE_S = 22;
const ORIGINS = ['https://soundwavekor.github.io'];
const TOKEN_URL = 'https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token';

let token = null, tokenExp = 0;
let last = null, lastAt = 0;

async function getToken(env) {
  if (!env.OPENSKY_CLIENT_ID || !env.OPENSKY_CLIENT_SECRET) return null;
  if (token && Date.now() < tokenExp - 60000) return token;
  const r = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: env.OPENSKY_CLIENT_ID, client_secret: env.OPENSKY_CLIENT_SECRET }),
  });
  if (!r.ok) throw new Error('OpenSky login failed (' + r.status + ')');
  const j = await r.json();
  token = j.access_token;
  tokenExp = Date.now() + (j.expires_in || 1800) * 1000;
  return token;
}

async function load(env) {
  const t = await getToken(env);
  const r = await fetch('https://opensky-network.org/api/states/all?' + BBOX, { headers: t ? { Authorization: 'Bearer ' + t } : {} });
  if (r.status === 401 && t) { token = null; }
  if (!r.ok) throw new Error('OpenSky ' + r.status);
  const j = await r.json();
  const s = (j.states || []).filter(a => a[5] != null && a[6] != null)
    .map(a => [a[0], (a[1] || '').trim(), a[2], a[5], a[6], a[7] != null ? a[7] : a[13], a[8], a[9], a[10], a[11]]);
  return JSON.stringify({ t: j.time, s, auth: !!t });
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const ok = ORIGINS.includes(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin);
    const cors = { 'Access-Control-Allow-Origin': ok ? origin : ORIGINS[0], 'Vary': 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: { ...cors, 'Access-Control-Allow-Methods': 'GET' } });
    const path = new URL(req.url).pathname;
    if (path !== '/korea') return new Response('Tiny ICN live relay. Use /korea', { status: 404, headers: cors });
    const json = (body, status) => new Response(body, { status: status || 200, headers: { ...cors, 'content-type': 'application/json', 'cache-control': 'no-store' } });
    if (last && Date.now() - lastAt < CACHE_S * 1000) return json(last);
    try {
      last = await load(env);
      lastAt = Date.now();
      return json(last);
    } catch (e) {
      if (last) return json(last);
      return json(JSON.stringify({ error: String(e && e.message || e) }), 502);
    }
  },
};
