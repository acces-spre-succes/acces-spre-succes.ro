import supabase from './_lib/db.js';
import { requireAuth } from './_lib/auth.js';
import { parseJson } from './_lib/parse.js';
import { handleOptions, setCors } from './_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);

  if (req.method === 'POST') {
    const body = await parseJson(req);
    const { data, error } = await supabase.from('volunteers').insert({
      first_name: body.firstName,
      last_name: body.lastName,
      age: body.age,
      email: body.email,
      phonenumber: body.phoneNumber,
      description: body.description || null,
      interested_department: body.interestedDepartment || null
    }).select().single();
    if (error) return res.status(400).json({ error: error.message });
    return res.status(201).json(data);
  }

  if (req.method === 'GET') {
    const claims = requireAuth(req, res);
    if (!claims) return;
    const { data, error } = await supabase.from('volunteers').select('*').order('id', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  }

  res.status(405).end();
}