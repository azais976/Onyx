// ============================================================
// Config Stripe partagée par les fonctions /api.
// Les vrais identifiants de prix viennent des variables
// d'environnement Vercel (jamais en dur dans le code).
// ============================================================

// Mappe une formule ONYX -> price_id Stripe (défini dans Vercel).
export const PRICE_IDS = {
  essentiel: process.env.STRIPE_PRICE_ESSENTIEL,
  croissance: process.env.STRIPE_PRICE_CROISSANCE,
  premium: process.env.STRIPE_PRICE_PREMIUM,
  reseau: process.env.STRIPE_PRICE_RESEAU_BASE,
};
// Prix « salon supplémentaire » (+50 €), facturé à la quantité pour le Réseau.
export const PRICE_SALON_SUPP = process.env.STRIPE_PRICE_SALON_SUPP;

// URL publique de l'app (pour les redirections de retour de paiement).
export const APP_URL = process.env.APP_URL || 'http://localhost:5173';

// Construit les lignes d'abonnement selon la formule choisie.
// Pour le Réseau : 1 ligne base (qté 1) + 1 ligne supplément (qté = salons en plus).
export function buildLineItems(forfait, extraSalons = 0) {
  if (forfait === 'reseau') {
    const items = [{ price: PRICE_IDS.reseau, quantity: 1 }];
    if (PRICE_SALON_SUPP && extraSalons > 0) {
      items.push({ price: PRICE_SALON_SUPP, quantity: extraSalons });
    }
    return items;
  }
  const price = PRICE_IDS[forfait];
  if (!price) throw new Error('Formule inconnue ou price_id manquant : ' + forfait);
  return [{ price, quantity: 1 }];
}
