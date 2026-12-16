const fromEnv = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');

let root;
if (fromEnv) {
  root = fromEnv;
} else if (import.meta.env.PROD) {
  root = '';
} else {
  root = 'http://localhost:8080';
}

export const BACKEND_URL = root;
export const API_BASE_URL = `${root}/api`;
export const STRIPE_SERVER_URL = `${root}/api/stripe`;

export const getImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${BACKEND_URL}${path}`;
};