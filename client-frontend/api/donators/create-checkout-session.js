import Stripe from 'stripe';
import { parseJson } from '../_lib/parse.js';
import { handleOptions, setCors } from '../_lib/cors.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  setCors(req, res);
  if (req.method !== 'POST') return res.status(405).end();
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const { amount, donorId, successUrl, cancelUrl } = await parseJson(req);
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [{ price_data: { currency: 'ron', product_data: { name: 'Donație Acces spre Succes' }, unit_amount: Math.round(amount * 100) }, quantity: 1 }],
    mode: 'payment',
    success_url: successUrl || `${req.headers.origin}/donate/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: cancelUrl || `${req.headers.origin}/donate`,
    metadata: { donorId: String(donorId || '') }
  });
  res.json({ url: session.url, sessionId: session.id });
}