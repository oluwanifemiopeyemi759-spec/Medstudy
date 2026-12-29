// Deletes only the authenticated student's own Supabase account.
const allowedOrigins = new Set([
  'https://medstudy-weld.vercel.app',
  'https://medstudy-git-main-medstudy5.vercel.app',
  'https://localhost',
  'capacitor://localhost',
  'http://localhost'
]);
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Vary', 'Origin');
  const origin = req.headers.origin || '';
  if (allowedOrigins.has(origin)) res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ error: 'Use POST.' });
  }
  const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!url || !serviceKey) return res.status(503).json({ error: 'Account deletion is not configured yet. Contact MedStudy support.' });
  if (!token) return res.status(401).json({ error: 'Sign in again before requesting deletion.' });
  if (req.body?.confirm !== true) return res.status(400).json({ error: 'Explicit deletion confirmation is required.' });
  try {
    const verified = await fetch(url + '/auth/v1/user', {
      headers: { apikey: serviceKey, Authorization: 'Bearer ' + token }
    });
    const user = await verified.json().catch(() => ({}));
    if (!verified.ok || !user.id) return res.status(401).json({ error: 'Your session could not be verified. Sign in again.' });
    const deleted = await fetch(url + '/auth/v1/admin/users/' + encodeURIComponent(user.id), {
      method: 'DELETE',
      headers: { apikey: serviceKey, Authorization: 'Bearer ' + serviceKey }
    });
    if (!deleted.ok) {
      const detail = await deleted.json().catch(() => ({}));
      return res.status(502).json({ error: detail.msg || detail.message || 'Supabase could not delete the account.' });
    }
    return res.status(200).json({ ok: true, message: 'Your MedStudy account and linked cloud records have been deleted.' });
  } catch (error) {
    return res.status(502).json({ error: 'The deletion service could not be reached. Please try again later.' });
  }
};
