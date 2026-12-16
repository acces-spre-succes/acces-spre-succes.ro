import formidable from 'formidable';
import { readFile } from 'fs/promises';

export const parseJson = (req) => new Promise((resolve, reject) => {
  let data = '';
  req.on('data', chunk => { data += chunk.toString(); });
  req.on('end', () => {
    try { resolve(data ? JSON.parse(data) : {}); }
    catch { reject(new Error('Invalid JSON body')); }
  });
  req.on('error', reject);
});

export const parseMultipart = (req) => new Promise((resolve, reject) => {
  const form = formidable({ maxFileSize: 4.5 * 1024 * 1024, keepExtensions: true });
  form.parse(req, (err, fields, files) => {
    if (err) reject(err);
    else resolve({ fields: flatFields(fields), files });
  });
});

const flatFields = (fields) => {
  const out = {};
  for (const [k, v] of Object.entries(fields)) {
    out[k] = Array.isArray(v) ? v[0] : v;
  }
  return out;
};

export const readFileBuffer = async (file) => {
  const path = file.filepath || file.path;
  return readFile(path);
};