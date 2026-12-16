import { requireAuth } from '../_lib/auth.js';
import { handleOptions, setCors } from '../_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  if (req.method !== 'GET') return res.status(405).end();
  const claims = requireAuth(req, res);
  if (!claims) return;
  res.json({ username: claims.username, role: claims.role });
}