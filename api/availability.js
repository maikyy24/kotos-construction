// Koto's Construction — availability calendar storage (Vercel serverless function).
// Storage: Upstash Redis (add it from Vercel > Storage / Marketplace; it sets the env vars below).
// Editing is protected by the EDIT_PIN environment variable.
const KEY = 'koto:availability';
const STATUSES = new Set(['open', 'part', 'booked']);

function redisEnv() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

function clean(body) {
  const days = {};
  const src = body && typeof body.days === 'object' && body.days ? body.days : {};
  for (const k of Object.keys(src).slice(0, 500)) {
    const v = src[k];
    if (!/^\d{4}-\d\d-\d\d$/.test(k) || !v || !STATUSES.has(v.s)) continue;
    days[k] = { s: v.s };
    if (typeof v.n === 'string' && v.n.trim()) days[k].n = v.n.trim().slice(0, 60);
  }
  return { days, updated: new Date().toISOString() };
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  return {};
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const env = redisEnv();
  if (!env) return res.status(503).json({ error: 'storage_not_configured' });
  const auth = { Authorization: `Bearer ${env.token}` };

  try {
    if (req.method === 'GET') {
      const r = await fetch(`${env.url}/get/${KEY}`, { headers: auth });
      const j = await r.json();
      return res.status(200).json(j.result ? JSON.parse(j.result) : { days: {} });
    }

    if (req.method === 'POST') {
      const pin = process.env.EDIT_PIN;
      if (!pin || req.headers['x-edit-pin'] !== pin) return res.status(401).json({ error: 'bad_pin' });
      if (req.query && req.query.check) return res.status(200).json({ ok: true });
      const data = clean(await readBody(req));
      const r = await fetch(`${env.url}/set/${KEY}`, { method: 'POST', headers: auth, body: JSON.stringify(data) });
      if (!r.ok) return res.status(502).json({ error: 'storage_error' });
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  } catch (e) {
    return res.status(500).json({ error: 'server_error' });
  }
};
