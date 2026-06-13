// ============================================================
// METTRE À JOUR LA QUANTITÉ « SALON SUPPLÉMENTAIRE » (Réseau)
// Appelée quand un barbier ajoute/retire un salon de son réseau.
// On ajuste la quantité de la ligne « +50 € » de son abonnement ;
// Stripe recalcule la facture (proratisation automatique).
//
// Body attendu : { subscriptionId, extraSalons }
//   extraSalons = nombre de salons EN PLUS du premier (donc salons-1)
// ============================================================
import Stripe from 'stripe';
import { PRICE_SALON_SUPP } from './_stripe-config.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const { subscriptionId, extraSalons } = req.body || {};
    if (!subscriptionId) return res.status(400).json({ error: 'subscriptionId requis' });
    const qty = Math.max(0, Number(extraSalons) || 0);

    const sub = await stripe.subscriptions.retrieve(subscriptionId);
    // Retrouve la ligne d'abonnement correspondant au « salon supplémentaire »
    const suppItem = sub.items.data.find(it => it.price.id === PRICE_SALON_SUPP);

    if (suppItem) {
      if (qty === 0) {
        // Plus de salon supplémentaire : on retire la ligne
        await stripe.subscriptionItems.del(suppItem.id, { proration_behavior: 'create_prorations' });
      } else {
        await stripe.subscriptionItems.update(suppItem.id, { quantity: qty, proration_behavior: 'create_prorations' });
      }
    } else if (qty > 0) {
      // Pas encore de ligne supplément : on l'ajoute
      await stripe.subscriptionItems.create({
        subscription: subscriptionId,
        price: PRICE_SALON_SUPP,
        quantity: qty,
        proration_behavior: 'create_prorations',
      });
    }

    return res.status(200).json({ ok: true, extraSalons: qty });
  } catch (e) {
    console.error('update-quantity error:', e);
    return res.status(500).json({ error: e.message });
  }
}
