const allowedOrigins = new Set([
  'https://medstudy-weld.vercel.app',
  'https://medstudy-git-main-medstudy5.vercel.app',
  'capacitor://localhost',
  'https://localhost',
  'http://localhost'
]);
function send(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(body);
}
function cors(req, res) {
  const origin = req.headers.origin || '';
  if (allowedOrigins.has(origin)) res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
}
async function countRows(url, serviceKey, table, filter = '', column = 'id') {
  const response = await fetch(url + '/rest/v1/' + table + '?select=' + column + filter, {
    headers: { apikey: serviceKey, Authorization: 'Bearer ' + serviceKey, Prefer: 'count=exact', Range: '0-0' }
  });
  if (!response.ok) throw new Error('Could not read aggregate ' + table + ' metrics.');
  const range = response.headers.get('content-range') || '';
  const total = Number(range.split('/').pop());
  return Number.isFinite(total) ? total : 0;
}
module.exports = async function handler(req, res) {
  cors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET, OPTIONS'); return send(res, 405, { error: 'Use GET.' }); }
  const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const ownerEmail = (process.env.MEDSTUDY_OWNER_EMAIL || '').trim().toLowerCase();
  if (!url || !publishableKey.startsWith('sb_publishable_') || !serviceKey || !ownerEmail) {
    return send(res, 503, { error: 'Owner analytics is not configured. The app owner must complete the private Vercel settings.' });
  }
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return send(res, 401, { error: 'Sign in with the owner account.' });
  try {
    const verified = await fetch(url + '/auth/v1/user', {
      headers: { apikey: publishableKey, Authorization: 'Bearer ' + token }
    });
    const user = await verified.json().catch(() => ({}));
    if (!verified.ok || !user.id) return send(res, 401, { error: 'Your session could not be verified. Sign in again.' });
    if (String(user.email || '').toLowerCase() !== ownerEmail) return send(res, 403, { error: 'This dashboard is restricted to the MedStudy owner account.' });
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const [allTimeSignIns, signIns30d, syncedStudents] = await Promise.all([
      countRows(url, serviceKey, 'sign_in_events'),
      countRows(url, serviceKey, 'sign_in_events', '&signed_in_at=gte.' + encodeURIComponent(since)),
      countRows(url, serviceKey, 'student_sync', '', 'user_id')
    ]);
    let registeredStudents = 0, activeStudents30d = 0, page = 1;
    while (page <= 20) {
      const response = await fetch(url + '/auth/v1/admin/users?page=' + page + '&per_page=1000', {
        headers: { apikey: serviceKey, Authorization: 'Bearer ' + serviceKey }
      });
      if (!response.ok) throw new Error('Could not read account totals.');
      const payload = await response.json();
      const users = Array.isArray(payload.users) ? payload.users : [];
      registeredStudents += users.length;
      activeStudents30d += users.filter(item => item.last_sign_in_at && Date.parse(item.last_sign_in_at) >= Date.now() - 30 * 24 * 60 * 60 * 1000).length;
      if (users.length < 1000) break;
      page++;
    }
    return send(res, 200, {
      registeredStudents, activeStudents30d, signIns30d, allTimeSignIns, syncedStudents,
      windowDays: 30, updatedAt: new Date().toISOString()
    });
  } catch (error) {
    return send(res, 502, { error: 'Owner analytics could not load. Check the database migration and server configuration.' });
  }
};
