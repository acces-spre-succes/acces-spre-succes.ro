import supabase from '../../_lib/db.js';
import { requireAuth } from '../../_lib/auth.js';
import { handleOptions, setCors } from '../../_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  if (req.method !== 'PATCH') return res.status(405).end();
  const claims = requireAuth(req, res);
  if (!claims) return;
  const { id } = req.query;
  const { data: current } = await supabase.from('upcoming_projects').select('completed').eq('id', id).single();
  const { data, error } = await supabase.from('upcoming_projects').update({ completed: !current?.completed }).eq('id', id).select().single();
  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
}