import bcrypt from 'bcryptjs';
import supabase from '../_lib/db.js';
import { requireAuth } from '../_lib/auth.js';
import { parseJson } from '../_lib/parse.js';
import { handleOptions, setCors } from '../_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  if (req.method !== 'POST') return res.status(405).end();
  const claims = requireAuth(req, res);
  if (!claims) return;
  const { currentPassword, newPassword } = await parseJson(req);
  const { data: users } = await supabase.from('admin_users').select('*').eq('id', claims.sub).limit(1);
  const user = users?.[0];
  if (!user) return res.status(404).json({ error: 'User not found' });
  const ok = await bcrypt.compare(currentPassword, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Current password incorrect' });
  const hash = await bcrypt.hash(newPassword, 12);
  await supabase.from('admin_users').update({ password_hash: hash }).eq('id', user.id);
  res.json({ message: 'Password changed' });
}