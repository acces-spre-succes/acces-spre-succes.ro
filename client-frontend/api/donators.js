import supabase from './_lib/db.js';
import { requireAuth } from './_lib/auth.js';
import { handleOptions, setCors } from './_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  if (req.method !== 'GET') return res.status(405).end();
  const claims = requireAuth(req, res);
  if (!claims) return;
  const { data, error } = await supabase.from('donators').select('*').order('submit_date', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
}