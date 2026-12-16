import supabase from '../_lib/db.js';
import { requireAuth } from '../_lib/auth.js';
import { handleOptions, setCors } from '../_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  if (req.method !== 'DELETE') return res.status(405).end();
  const claims = requireAuth(req, res);
  if (!claims) return;
  const { id } = req.query;
  const { error } = await supabase.from('event_photos').delete().eq('id', id);
  if (error) return res.status(400).json({ error: error.message });
  res.status(204).end();
}