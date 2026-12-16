import supabase from '../_lib/db.js';
import { requireAuth } from '../_lib/auth.js';
import { parseMultipart } from '../_lib/parse.js';
import { uploadImage } from '../_lib/storage.js';
import { handleOptions, setCors } from '../_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  const { id } = req.query;

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('upcoming_projects').select('*').eq('id', id).single();
    if (error) return res.status(404).json({ error: 'Not found' });
    const { data: links } = await supabase.from('project_volunteers').select('team_member_id').eq('project_id', id);
    const mids = (links || []).map(l => l.team_member_id);
    const { data: vols } = mids.length ? await supabase.from('team_members').select('id,first_name,last_name,photo_path,role').in('id', mids) : { data: [] };
    return res.json({ ...data, volunteers: vols || [] });
  }

  const claims = requireAuth(req, res);
  if (!claims) return;

  if (req.method === 'PUT') {
    const { fields, files } = await parseMultipart(req);
    const imageFile = files.image?.[0] || files.image;
    const updates = { title: fields.title, description: fields.description };
    if (imageFile) updates.image_path = await uploadImage(imageFile);
    const { data, error } = await supabase.from('upcoming_projects').update(updates).eq('id', id).select().single();
    if (error) return res.status(400).json({ error: error.message });
    return res.json(data);
  }

  if (req.method === 'DELETE') {
    await supabase.from('project_volunteers').delete().eq('project_id', id);
    await supabase.from('event_photos').delete().eq('project_id', id);
    const { error } = await supabase.from('upcoming_projects').delete().eq('id', id);
    if (error) return res.status(400).json({ error: error.message });
    return res.status(204).end();
  }

  res.status(405).end();
}