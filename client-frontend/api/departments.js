import supabase from './_lib/db.js';
import { requireAuth } from './_lib/auth.js';
import { parseJson } from './_lib/parse.js';
import { handleOptions, setCors } from './_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('departments').select('*').order('display_order').order('id');
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  }

  if (req.method === 'POST') {
    const claims = requireAuth(req, res);
    if (!claims) return;
    const body = await parseJson(req);
    const { data, error } = await supabase.from('departments').insert(body).select().single();
    if (error) return res.status(400).json({ error: error.message });
    return res.status(201).json(data);
  }

  res.status(405).end();
}