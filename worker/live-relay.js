// Tiny ICN live relay (Cloudflare Worker).
// GET /korea → aircraft over and around South Korea from adsb.lol (ODbL, https://adsb.lol), as
// {t, s:[[hex, callsign, country, lon, lat, alt_m, on_ground, speed_ms, track, vrate_ms, type, registration], ...], src:'adsb.lol'}.
// The fields match the OpenSky snapshots the page already reads, plus aircraft type and registration.
// One adsb.lol call is shared for CACHE_S seconds: in this instance's memory, and between instances in the same
// Cloudflare location through the edge cache. If adsb.lol fails, the last answer is served for up to STALE_S seconds.
const SRC = 'https://api.adsb.lol/v2/point/35.85/128.05/250';
const CACHE_S = 20, STALE_S = 120;
const ORIGINS = ['https://soundwavekor.github.io'];

let last = null, lastAt = 0;   // lastAt: time of the data itself, ms

async function load() {
  const r = await fetch(SRC, {
    cf: { cacheTtl: CACHE_S, cacheEverything: true },   // shared by all instances in this location
    signal: AbortSignal.timeout(7000),
    headers: { 'User-Agent': 'tiny-icn-live relay', 'Accept': 'application/json' },
  });
  if (!r.ok) throw new Error('adsb.lol ' + r.status);
  const j = await r.json();
  const s = (j.ac || []).filter(a => a.lat != null && a.lon != null && (a.seen_pos == null || a.seen_pos < 60))
    .map(a => {
      const gnd = a.alt_baro === 'ground';
      const ft = gnd ? 0 : typeof a.alt_baro === 'number' ? a.alt_baro : typeof a.alt_geom === 'number' ? a.alt_geom : null;
      const rate = typeof a.baro_rate === 'number' ? a.baro_rate : typeof a.geom_rate === 'number' ? a.geom_rate : null;
      return [a.hex, (a.flight || '').trim(), '', a.lon, a.lat, ft == null ? null : Math.round(ft / 3.281), gnd,
        a.gs == null ? null : +(a.gs / 1.944).toFixed(1), a.track == null ? (a.true_heading ?? null) : Math.round(a.track),
        rate == null ? null : +(rate / 196.85).toFixed(1), a.t || '', a.r || ''];
    });
  const now = j.now || Date.now();
  last = JSON.stringify({ t: Math.floor(now / 1000), s, src: 'adsb.lol' });
  lastAt = now;
}

export default {
  async fetch(req) {
    const origin = req.headers.get('Origin') || '';
    const ok = ORIGINS.includes(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin);
    const cors = { 'Access-Control-Allow-Origin': ok ? origin : ORIGINS[0], 'Vary': 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: { ...cors, 'Access-Control-Allow-Methods': 'GET' } });
    if (new URL(req.url).pathname !== '/korea') return new Response('Tiny ICN live relay. Use /korea', { status: 404, headers: cors });
    const json = (body, status) => new Response(body, { status: status || 200, headers: { ...cors, 'content-type': 'application/json', 'cache-control': 'no-store' } });
    if (last && Date.now() - lastAt < CACHE_S * 1000) return json(last);
    try {
      await load();
      return json(last);
    } catch (e) {
      if (last && Date.now() - lastAt < STALE_S * 1000) return json(last);
      return json(JSON.stringify({ error: String(e && e.message || e) }), 502);
    }
  },
};
