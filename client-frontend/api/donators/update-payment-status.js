import supabase from '../_lib/db.js';
import { parseJson } from '../_lib/parse.js';
import { handleOptions, setCors } from '../_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  if (req.method !== 'POST') return res.status(405).end();
  const { donorId, sessionId, status } = await parseJson(req);
  const { error } = await supabase.from('donators').update({ payment_id: sessionId, paymentstatus: status || 'COMPLETED' }).eq('id', donorId);
  if (error) return res.status(400).json({ error: error.message });
  res.json({ message: 'Status updated' });
}