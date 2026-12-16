import supabase from './_lib/db.js';
import { requireAuth } from './_lib/auth.js';
import { parseMultipart } from './_lib/parse.js';
import { uploadImage } from './_lib/storage.js';
import { handleOptions, setCors } from './_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);

  if (req.method === 'GET') {
    let query = supabase.from('event_photos').select('*').order('display_order').order('id');
    if (req.query.projectId) query = query.eq('project_id', req.query.projectId);
    if (req.query.projectType) query = query.eq('project_type', req.query.projectType);
    const { data, error } = await query;
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  }

  if (req.method === 'POST') {
    const claims = requireAuth(req, res);
    if (!claims) return;
    const { fields, files } = await parseMultipart(req);
    const photoFile = files.photo?.[0] || files.photo;
    if (!photoFile) return res.status(400).json({ error: 'Photo file required' });
    const photoPath = await uploadImage(photoFile);
    const { data, error } = await supabase.from('event_photos').insert({
      project_id: parseInt(fields.projectId),
      project_type: fields.projectType || 'UPCOMING',
      photo_path: photoPath,
      caption: fields.caption || null,
      display_order: parseInt(fields.displayOrder || '0')
    }).select().single();
    if (error) return res.status(400).json({ error: error.message });
    return res.status(201).json(data);
  }

  res.status(405).end();
}