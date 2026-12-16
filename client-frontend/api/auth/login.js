import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import supabase from '../_lib/db.js';
import { parseJson } from '../_lib/parse.js';
import { handleOptions, setCors } from '../_lib/cors.js';
import { ensureAdminExists } from '../_bootstrap.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  if (req.method !== 'POST') return res.status(405).end();
  await ensureAdminExists();
  const { username, password } = await parseJson(req);
  const { data: users } = await supabase.from('admin_users').select('*').eq('username', username).limit(1);
  const user = users?.[0];
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  await supabase.from('admin_users').update({ last_login_at: new Date().toISOString() }).eq('id', user.id);
  const expMs = parseInt(process.env.JWT_EXPIRATION_MS || '86400000');
  const token = jwt.sign({ sub: String(user.id), username: user.username, role: user.role }, process.env.JWT_SECRET, { expiresIn: Math.floor(expMs / 1000) });
  res.json({ token, username: user.username, expiresIn: expMs });
}