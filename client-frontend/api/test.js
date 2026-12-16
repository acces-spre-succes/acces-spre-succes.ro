import supabase from './_lib/db.js';
import { handleOptions, setCors } from './_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  const { data, error } = await supabase.from('admin_users').select('id').limit(1);
  if (error) return res.status(500).json({ status: 'error', message: error.message });
  res.json({ status: 'connected', url: process.env.SUPABASE_URL });
}