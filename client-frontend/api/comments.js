import supabase from './_lib/db.js';
import { parseJson } from './_lib/parse.js';
import { handleOptions, setCors } from './_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);

  if (req.method === 'POST') {
    const body = await parseJson(req);
    const { data, error } = await supabase.from('comments').insert({
      username: body.username,
      comment: body.comment
    }).select().single();
    if (error) return res.status(400).json({ error: error.message });
    return res.status(201).json(data);
  }

  if (req.method === 'GET') {
    let query = supabase.from('comments').select('*').order('published_date', { ascending: false });
    if (req.query.start) query = query.gte('published_date', req.query.start);
    if (req.query.end) query = query.lte('published_date', req.query.end);
    const { data, error } = await query;
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  }

  res.status(405).end();
}