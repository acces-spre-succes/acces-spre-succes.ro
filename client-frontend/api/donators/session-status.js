import Stripe from 'stripe';
import { handleOptions, setCors } from '../_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  if (req.method !== 'GET') return res.status(405).end();
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const sessionId = req.query.sessionId || req.query.session_id;
  if (!sessionId) return res.status(400).json({ error: 'sessionId required' });
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  res.json({ status: session.payment_status, customerEmail: session.customer_details?.email, metadata: session.metadata });
}