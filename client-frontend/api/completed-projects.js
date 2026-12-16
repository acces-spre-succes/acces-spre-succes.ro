import supabase from './_lib/db.js';
import { handleOptions, setCors } from './_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  if (req.method !== 'GET') return res.status(405).end();
  const { data, error } = await supabase.from('upcoming_projects').select('*').eq('completed', true).order('id', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
}