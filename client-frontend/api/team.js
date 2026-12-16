import supabase from './_lib/db.js';
import { requireAuth } from './_lib/auth.js';
import { parseMultipart } from './_lib/parse.js';
import { uploadImage } from './_lib/storage.js';
import { handleOptions, setCors } from './_lib/cors.js';

const withDepts = async (members) => {
  if (!members.length) return members;
  const ids = members.map(m => m.id);
  const { data: links } = await supabase.from('team_member_departments').select('team_member_id,department_id').in('team_member_id', ids);
  const deptIds = [...new Set((links || []).map(l => l.department_id))];
  const { data: depts } = deptIds.length ? await supabase.from('departments').select('*').in('id', deptIds) : { data: [] };
  return members.map(m => {
    const myDeptIds = (links || []).filter(l => l.team_member_id === m.id).map(l => l.department_id);
    return { ...m, departments: (depts || []).filter(d => myDeptIds.includes(d.id)) };
  });
};

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);

  if (req.method === 'GET') {
    let query = supabase.from('team_members').select('*').eq('archived', false).order('display_order').order('id');
    if (req.query.departmentId) {
      const { data: links } = await supabase.from('team_member_departments').select('team_member_id').eq('department_id', req.query.departmentId);
      const memberIds = (links || []).map(l => l.team_member_id);
      if (!memberIds.length) return res.json([]);
      query = query.in('id', memberIds);
    }
    const { data, error } = await query;
    if (error) return res.status(500).json({ error: error.message });
    return res.json(await withDepts(data));
  }

  if (req.method === 'POST') {
    const claims = requireAuth(req, res);
    if (!claims) return;
    const { fields, files } = await parseMultipart(req);
    const photoFile = files.photo?.[0] || files.photo;
    const photoPath = photoFile ? await uploadImage(photoFile) : null;
    const deptIds = fields.departmentIds ? JSON.parse(fields.departmentIds) : [];
    const { data: member, error } = await supabase.from('team_members').insert({
      first_name: fields.firstName,
      last_name: fields.lastName,
      email: fields.email,
      role: fields.role || null,
      bio: fields.bio || null,
      photo_path: photoPath,
      display_order: parseInt(fields.displayOrder || '0'),
      archived: false
    }).select().single();
    if (error) return res.status(400).json({ error: error.message });
    if (deptIds.length) {
      await supabase.from('team_member_departments').insert(deptIds.map(did => ({ team_member_id: member.id, department_id: did })));
    }
    return res.status(201).json(member);
  }

  res.status(405).end();
}