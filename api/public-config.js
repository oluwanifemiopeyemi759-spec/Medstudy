// Public Supabase browser configuration. The publishable key is designed to be public;
// never return or expose SUPABASE_SERVICE_ROLE_KEY from this endpoint.
module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Use GET.' });
  }
  const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || '';
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url) || !key.startsWith('sb_publishable_')) {
    return res.status(503).json({ error: 'Student account services are not configured.' });
  }
  return res.status(200).json({ url, key });
};
