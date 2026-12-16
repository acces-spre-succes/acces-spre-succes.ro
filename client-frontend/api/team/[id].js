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
    const { data, error } = await supabase.from('team_members').select('*').eq('id', id).single();
    if (error) return res.status(404).json({ error: 'Not found' });
    const { data: links } = await supabase.from('team_member_departments').select('department_id').eq('team_member_id', id);
    const deptIds = (links || []).map(l => l.department_id);
    const { data: depts } = deptIds.length ? await supabase.from('departments').select('*').in('id', deptIds) : { data: [] };
    return res.json({ ...data, departments: depts || [] });
  }

  const claims = requireAuth(req, res);
  if (!claims) return;

  if (req.method === 'PUT') {
    const { fields, files } = await parseMultipart(req);
    const photoFile = files.photo?.[0] || files.photo;
    const updates = {
      first_name: fields.firstName,
      last_name: fields.lastName,
      email: fields.email,
      role: fields.role || null,
      bio: fields.bio || null,
      display_order: parseInt(fields.displayOrder || '0')
    };
    if (photoFile) updates.photo_path = await uploadImage(photoFile);
    const deptIds = fields.departmentIds ? JSON.parse(fields.departmentIds) : null;
    const { data, error } = await supabase.from('team_members').update(updates).eq('id', id).select().single();
    if (error) return res.status(400).json({ error: error.message });
    if (deptIds !== null) {
      await supabase.from('team_member_departments').delete().eq('team_member_id', id);
      if (deptIds.length) {
        await supabase.from('team_member_departments').insert(deptIds.map(did => ({ team_member_id: parseInt(id), department_id: did })));
      }
    }
    return res.json(data);
  }

  if (req.method === 'DELETE') {
    await supabase.from('team_member_departments').delete().eq('team_member_id', id);
    await supabase.from('project_volunteers').delete().eq('team_member_id', id);
    const { error } = await supabase.from('team_members').delete().eq('id', id);
    if (error) return res.status(400).json({ error: error.message });
    return res.status(204).end();
  }

  res.status(405).end();
}