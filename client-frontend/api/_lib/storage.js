import supabase from './db.js';
import { readFileBuffer } from './parse.js';

const BUCKET = 'uploads';

export const uploadImage = async (file) => {
  if (!file) return null;
  const buffer = await readFileBuffer(file);
  const ext = file.originalFilename?.split('.').pop() || 'jpg';
  const path = `${Date.now()}_${file.originalFilename || `upload.${ext}`}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, buffer, {
    contentType: file.mimetype || 'image/jpeg',
    upsert: false
  });
  if (error) throw error;
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
};