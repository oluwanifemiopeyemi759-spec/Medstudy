// Public Supabase browser configuration. The publishable key is intentionally public.
module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).json({ error: 'Use GET.' });
  }
  const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || '';
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url) || !key.startsWith('sb_publishable_')) {
    return res.status(503).json({ error: 'Student account services are not configured. Add SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY to the Vercel project and redeploy.', missing: { url: !(url.startsWith('https://') && url.slice(8).endsWith('.supabase.co') && !url.slice(8).includes('/')), publishableKey: !key.startsWith('sb_publishable_') } });
  }
  return res.status(200).json({ url, key });
};
