// ============================================================
// WEBHOOK STRIPE — reçoit les événements (paiement, résiliation…)
// C'est la SOURCE DE VÉRITÉ d'un abonnement : ne te fie jamais
// au seul retour navigateur pour activer un accès payant.
//
// Variables d'environnement :
//   STRIPE_SECRET_KEY
//   STRIPE_WEBHOOK_SECRET   (whsec_… donné par Stripe à la création du webhook)
//
// IMPORTANT : ce handler doit lire le corps BRUT (raw) pour vérifier
// la signature. On désactive donc le bodyParser.
//
// NOTE : sans base de données, on ne peut pas “mémoriser” l'état ici.
// Pour l'instant ce webhook journalise les événements. Quand le backend
// Supabase sera branché, c'est ici qu'on mettra à jour le statut
// d'abonnement du salon (actif / annulé / impayé).
// ============================================================
import Stripe from 'stripe';

export const config = { api: { bodyParser: false } };

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    const raw = await readRawBody(req);
    event = stripe.webhooks.constructEvent(raw, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (e) {
    console.error('Webhook signature invalide:', e.message);
    return res.status(400).send(`Webhook Error: ${e.message}`);
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const s = event.data.object;
      // s.client_reference_id = salonId ; s.customer = customerId ; s.subscription = subId
      console.log('Abonnement créé pour salon', s.client_reference_id, '→ customer', s.customer);
      // TODO (Supabase) : marquer le salon comme abonné + stocker customerId/subscriptionId
      break;
    }
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const sub = event.data.object;
      console.log('Abonnement', sub.id, 'statut:', sub.status);
      // TODO (Supabase) : mettre à jour le statut (actif / annulé / impayé)
      break;
    }
    case 'invoice.payment_failed': {
      console.log('Paiement échoué pour', event.data.object.customer);
      // TODO (Supabase) : notifier / suspendre l'accès après plusieurs échecs
      break;
    }
    default:
      break;
  }
  return res.status(200).json({ received: true });
}
