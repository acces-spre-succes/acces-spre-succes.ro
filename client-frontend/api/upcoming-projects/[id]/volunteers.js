import supabase from '../../_lib/db.js';
import { requireAuth } from '../../_lib/auth.js';
import { parseJson } from '../../_lib/parse.js';
import { handleOptions, setCors } from '../../_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  if (req.method !== 'PUT') return res.status(405).end();
  const claims = requireAuth(req, res);
  if (!claims) return;
  const { id } = req.query;
  const memberIds = await parseJson(req);
  await supabase.from('project_volunteers').delete().eq('project_id', id);
  if (memberIds.length) {
    await supabase.from('project_volunteers').insert(memberIds.map(mid => ({ project_id: parseInt(id), team_member_id: mid })));
  }
  res.json({ message: 'Volunteers updated' });
}