import bcrypt from 'bcryptjs';
import supabase from './_lib/db.js';
import { handleOptions, setCors } from './_lib/cors.js';

// Called once on first login if no admin exists yet.
// Not publicly documented — only triggered internally by auth/login.
export const ensureAdminExists = async () => {
  const user = process.env.ADMIN_BOOTSTRAP_USERNAME;
  const pass = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (!user || !pass) return;
  const { data: existing } = await supabase.from('admin_users').select('id').limit(1);
  if (existing?.length) return;
  const hash = await bcrypt.hash(pass, 12);
  await supabase.from('admin_users').insert({ username: user, password_hash: hash, role: 'ADMIN', created_at: new Date().toISOString() });
};