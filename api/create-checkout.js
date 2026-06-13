// ============================================================
// CRÉER UN ABONNEMENT (Stripe Checkout)
// L'app appelle cette fonction avec la formule choisie.
// On crée une session d'abonnement et on renvoie l'URL de
// paiement hébergée par Stripe (aucune donnée bancaire dans l'app).
//
// Variables d'environnement Vercel nécessaires :
//   STRIPE_SECRET_KEY            (sk_live_… — JAMAIS dans le code)
//   STRIPE_PRICE_ESSENTIEL       (price_…)
//   STRIPE_PRICE_CROISSANCE      (price_…)
//   STRIPE_PRICE_PREMIUM         (price_…)
//   STRIPE_PRICE_RESEAU_BASE     (price_…)
//   STRIPE_PRICE_SALON_SUPP      (price_…)
//   APP_URL                      (https://ton-app.vercel.app)
// ============================================================
import Stripe from 'stripe';
import { buildLineItems, APP_URL } from './_stripe-config.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const { forfait, salonId, salonNom, extraSalons = 0 } = req.body || {};
    if (!forfait) return res.status(400).json({ error: 'forfait requis' });

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: buildLineItems(forfait, Number(extraSalons) || 0),
      // Permet d'identifier le salon au retour et dans le webhook
      client_reference_id: salonId || '',
      metadata: { salonId: salonId || '', salonNom: salonNom || '', forfait },
      allow_promotion_codes: true,
      success_url: `${APP_URL}/?abo=success&salon=${encodeURIComponent(salonId || '')}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${APP_URL}/?abo=cancel`,
    });

    return res.status(200).json({ url: session.url });
  } catch (e) {
    console.error('create-checkout error:', e);
    return res.status(500).json({ error: e.message });
  }
}
