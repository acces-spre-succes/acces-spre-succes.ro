import supabase from './_lib/db.js';
import { requireAuth } from './_lib/auth.js';
import { parseMultipart } from './_lib/parse.js';
import { uploadImage } from './_lib/storage.js';
import { handleOptions, setCors } from './_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('articles').select('*').order('id', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  }

  if (req.method === 'POST') {
    const claims = requireAuth(req, res);
    if (!claims) return;
    const { fields, files } = await parseMultipart(req);
    const imageFile = files.image?.[0] || files.image;
    const imagePath = imageFile ? await uploadImage(imageFile) : null;
    const { data, error } = await supabase.from('articles').insert({
      title: fields.title,
      description: fields.description,
      image_path: imagePath
    }).select().single();
    if (error) return res.status(400).json({ error: error.message });
    return res.status(201).json(data);
  }

  res.status(405).end();
}