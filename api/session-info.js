// ============================================================
// INFOS DE SESSION (après retour de paiement)
// L'app appelle ceci avec le session_id reçu dans l'URL de retour
// pour récupérer l'identifiant client + abonnement Stripe et les
// mémoriser sur le salon (afin d'ouvrir le portail plus tard).
//
// Body attendu : { sessionId }
// ============================================================
import Stripe from 'stripe';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const { sessionId } = req.body || {};
    if (!sessionId) return res.status(400).json({ error: 'sessionId requis' });
    const s = await stripe.checkout.sessions.retrieve(sessionId);
    return res.status(200).json({
      salonId: s.client_reference_id || '',
      forfait: s.metadata?.forfait || '',
      customerId: s.customer || '',
      subscriptionId: s.subscription || '',
      status: s.status || '',
      paid: s.payment_status === 'paid' || s.status === 'complete',
    });
  } catch (e) {
    console.error('session-info error:', e);
    return res.status(500).json({ error: e.message });
  }
}
