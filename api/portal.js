// ============================================================
// PORTAIL CLIENT STRIPE
// Ouvre la page Stripe où le barbier gère son abonnement :
// changer de carte, voir/télécharger ses factures, résilier.
//
// Body attendu : { customerId }
// (l'identifiant client Stripe, récupéré après le 1er paiement)
// ============================================================
import Stripe from 'stripe';
import { APP_URL } from './_stripe-config.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const { customerId } = req.body || {};
    if (!customerId) return res.status(400).json({ error: 'customerId requis' });

    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${APP_URL}/?abo=portal-return`,
    });
    return res.status(200).json({ url: session.url });
  } catch (e) {
    console.error('portal error:', e);
    return res.status(500).json({ error: e.message });
  }
}
