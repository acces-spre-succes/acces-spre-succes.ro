import supabase from './_lib/db.js';
import { requireAuth } from './_lib/auth.js';
import { parseMultipart } from './_lib/parse.js';
import { uploadImage } from './_lib/storage.js';
import { handleOptions, setCors } from './_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('testimonials').select('*').order('display_order').order('id');
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  }

  if (req.method === 'POST') {
    const claims = requireAuth(req, res);
    if (!claims) return;
    const { fields, files } = await parseMultipart(req);
    const photoFile = files.photo?.[0] || files.photo;
    const photoPath = photoFile ? await uploadImage(photoFile) : null;
    const { data, error } = await supabase.from('testimonials').insert({
      author_name: fields.authorName,
      role: fields.role || null,
      quote: fields.quote,
      photo_path: photoPath,
      display_order: parseInt(fields.displayOrder || '0')
    }).select().single();
    if (error) return res.status(400).json({ error: error.message });
    return res.status(201).json(data);
  }

  res.status(405).end();
}