import supabase from '../../_lib/db.js';
import { handleOptions, setCors } from '../../_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  if (req.method !== 'GET') return res.status(405).end();
  const { id } = req.query;
  const { data: links } = await supabase.from('team_member_departments').select('team_member_id').eq('department_id', id);
  if (!links?.length) return res.json([]);
  const ids = links.map(l => l.team_member_id);
  const { data, error } = await supabase.from('team_members').select('*').in('id', ids).eq('archived', false).order('display_order');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
}