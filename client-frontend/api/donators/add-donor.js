import supabase from '../_lib/db.js';
import { parseJson } from '../_lib/parse.js';
import { handleOptions, setCors } from '../_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  if (req.method !== 'POST') return res.status(405).end();
  const body = await parseJson(req);
  const { data, error } = await supabase.from('donators').insert({
    first_name: body.firstName,
    last_name: body.lastName,
    email: body.email,
    amount: body.amount,
    paymentstatus: 'PENDING'
  }).select().single();
  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json(data);
}