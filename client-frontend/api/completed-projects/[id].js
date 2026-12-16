import supabase from '../_lib/db.js';
import { requireAuth } from '../_lib/auth.js';
import { handleOptions, setCors } from '../_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  const { id } = req.query;

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('upcoming_projects').select('*').eq('id', id).eq('completed', true).single();
    if (error) return res.status(404).json({ error: 'Not found' });
    return res.json(data);
  }

  if (req.method === 'DELETE') {
    const claims = requireAuth(req, res);
    if (!claims) return;
    await supabase.from('project_volunteers').delete().eq('project_id', id);
    await supabase.from('event_photos').delete().eq('project_id', id);
    const { error } = await supabase.from('upcoming_projects').delete().eq('id', id);
    if (error) return res.status(400).json({ error: error.message });
    return res.status(204).end();
  }

  res.status(405).end();
}