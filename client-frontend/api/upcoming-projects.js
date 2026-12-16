import supabase from './_lib/db.js';
import { requireAuth } from './_lib/auth.js';
import { parseMultipart } from './_lib/parse.js';
import { uploadImage } from './_lib/storage.js';
import { handleOptions, setCors } from './_lib/cors.js';
import jwt from 'jsonwebtoken';

const withVolunteers = async (projects) => {
  if (!projects.length) return projects;
  const pids = projects.map(p => p.id);
  const { data: links } = await supabase.from('project_volunteers').select('project_id,team_member_id').in('project_id', pids);
  if (!links?.length) return projects.map(p => ({ ...p, volunteers: [] }));
  const mids = [...new Set(links.map(l => l.team_member_id))];
  const { data: members } = await supabase.from('team_members').select('id,first_name,last_name,photo_path,role').in('id', mids);
  return projects.map(p => {
    const memberIds = links.filter(l => l.project_id === p.id).map(l => l.team_member_id);
    return { ...p, volunteers: (members || []).filter(m => memberIds.includes(m.id)) };
  });
};

const slugify = (title) => title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const isAuthenticated = (req) => {
  try {
    const auth = req.headers.authorization;
    if (!auth?.startsWith('Bearer ')) return false;
    jwt.verify(auth.slice(7), process.env.JWT_SECRET);
    return true;
  } catch { return false; }
};

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);

  if (req.method === 'GET') {
    const admin = isAuthenticated(req);
    const showAll = admin && req.query.all === 'true';
    let query = supabase.from('upcoming_projects').select('*').order('id', { ascending: false });
    if (!showAll) query = query.eq('completed', false);
    const { data, error } = await query;
    if (error) return res.status(500).json({ error: error.message });
    return res.json(await withVolunteers(data));
  }

  if (req.method === 'POST') {
    const claims = requireAuth(req, res);
    if (!claims) return;
    const { fields, files } = await parseMultipart(req);
    const imageFile = files.image?.[0] || files.image;
    const imagePath = imageFile ? await uploadImage(imageFile) : null;
    const slug = slugify(fields.title || '') || String(Date.now());
    const { data, error } = await supabase.from('upcoming_projects').insert({
      title: fields.title,
      description: fields.description,
      image_path: imagePath,
      completed: false,
      slug
    }).select().single();
    if (error) return res.status(400).json({ error: error.message });
    return res.status(201).json(data);
  }

  res.status(405).end();
}