import supabase from '../_lib/db.js';
import { handleOptions, setCors } from '../_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  if (req.method !== 'GET') return res.status(405).end();
  const { slug } = req.query;
  const { data, error } = await supabase.from('upcoming_projects').select('*').eq('slug', slug).single();
  if (error) return res.status(404).json({ error: 'Not found' });
  const { data: links } = await supabase.from('project_volunteers').select('team_member_id').eq('project_id', data.id);
  const mids = (links || []).map(l => l.team_member_id);
  const { data: vols } = mids.length ? await supabase.from('team_members').select('id,first_name,last_name,photo_path,role').in('id', mids) : { data: [] };
  const { data: photos } = await supabase.from('event_photos').select('*').eq('project_id', data.id).order('display_order').order('id');
  res.json({ ...data, volunteers: vols || [], eventPhotos: photos || [] });
}