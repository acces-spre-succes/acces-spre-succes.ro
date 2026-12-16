import supabase from '../_lib/db.js';
import { requireAuth } from '../_lib/auth.js';
import { parseJson } from '../_lib/parse.js';
import { handleOptions, setCors } from '../_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  const { id } = req.query;

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('departments').select('*').eq('id', id).single();
    if (error) return res.status(404).json({ error: 'Not found' });
    return res.json(data);
  }

  const claims = requireAuth(req, res);
  if (!claims) return;

  if (req.method === 'PUT') {
    const body = await parseJson(req);
    const { data, error } = await supabase.from('departments').update(body).eq('id', id).select().single();
    if (error) return res.status(400).json({ error: error.message });
    return res.json(data);
  }

  if (req.method === 'DELETE') {
    await supabase.from('team_member_departments').delete().eq('department_id', id);
    const { error } = await supabase.from('departments').delete().eq('id', id);
    if (error) return res.status(400).json({ error: error.message });
    return res.status(204).end();
  }

  res.status(405).end();
}