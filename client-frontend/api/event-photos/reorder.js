import supabase from '../_lib/db.js';
import { requireAuth } from '../_lib/auth.js';
import { parseJson } from '../_lib/parse.js';
import { handleOptions, setCors } from '../_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  if (req.method !== 'PATCH') return res.status(405).end();
  const claims = requireAuth(req, res);
  if (!claims) return;
  const items = await parseJson(req);
  await Promise.all(items.map(item => supabase.from('event_photos').update({ display_order: item.displayOrder }).eq('id', item.id)));
  res.json({ message: 'Reordered' });
}