import jwt from 'jsonwebtoken';

export const verifyToken = (req) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) throw new Error('Unauthorized');
  return jwt.verify(auth.slice(7), process.env.JWT_SECRET);
};

export const requireAuth = (req, res) => {
  try {
    return verifyToken(req);
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
    return null;
  }
};