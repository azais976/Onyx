# ONYX — Mise en place des abonnements Stripe

Ce guide explique comment activer les paiements d'abonnement.
**Important :** les paiements ne fonctionnent qu'une fois l'app déployée en ligne
(Vercel) avec HTTPS. En local, les boutons afficheront un message « disponible
une fois l'app déployée ».

---

## 1. Créer les 5 prix dans Stripe (mode Réel)

Dashboard Stripe → **Produits** → **Ajouter un produit**. Pour chacun :
montant en EUR, modèle **Récurrent**, période **Mensuel**.

| Produit                       | Prix     | Variable d'environnement      |
|-------------------------------|----------|-------------------------------|
| ONYX — Essentiel              | 49 €/mois | `STRIPE_PRICE_ESSENTIEL`      |
| ONYX — Croissance             | 99 €/mois | `STRIPE_PRICE_CROISSANCE`     |
| ONYX — Premium                | 179 €/mois| `STRIPE_PRICE_PREMIUM`        |
| ONYX — Réseau (base)          | 199 €/mois| `STRIPE_PRICE_RESEAU_BASE`    |
| ONYX — Salon supplémentaire   | 50 €/mois | `STRIPE_PRICE_SALON_SUPP`     |

Copie le `price_…` de chaque produit (section Tarification).

## 2. Récupérer la clé secrète

Stripe → **Développeurs → Clés API** → copie la clé secrète `sk_live_…`.
⚠️ Ne la mets JAMAIS dans le code ni sur GitHub. Uniquement dans Vercel (étape 4).

## 3. Déployer sur Vercel

1. Pousse le projet sur GitHub.
2. Sur vercel.com → New Project → importe le dépôt.
3. Framework : Vite. Laisse les réglages par défaut. Déploie.

## 4. Ajouter les variables d'environnement (Vercel → Settings → Environment Variables)

```
ANTHROPIC_API_KEY        = sk-ant-...
STRIPE_SECRET_KEY        = sk_live_...
STRIPE_PRICE_ESSENTIEL   = price_...
STRIPE_PRICE_CROISSANCE  = price_...
STRIPE_PRICE_PREMIUM     = price_...
STRIPE_PRICE_RESEAU_BASE = price_...
STRIPE_PRICE_SALON_SUPP  = price_...
APP_URL                  = https://ton-app.vercel.app
STRIPE_WEBHOOK_SECRET    = whsec_...   (voir étape 5)
```
Puis **redéploie** pour que les variables soient prises en compte.

## 5. Créer le webhook Stripe

Stripe → **Développeurs → Webhooks → Ajouter un endpoint** :
- URL : `https://ton-app.vercel.app/api/webhook`
- Événements : `checkout.session.completed`, `customer.subscription.updated`,
  `customer.subscription.deleted`, `invoice.payment_failed`
- Copie le **Signing secret** `whsec_…` → variable `STRIPE_WEBHOOK_SECRET`, puis redéploie.

## 6. Tester (avec ta propre carte)

1. Connecte-toi à un salon, onglet **Abonnement**, clique **S'abonner**.
2. Paie avec ta vraie carte (mode Réel = vrai paiement).
3. Au retour, la bannière « Abonnement activé » s'affiche et le portail devient accessible.
4. Va dans Stripe pour **rembourser / annuler** ce test.

## Notes

- **Réseau** : facturé 199 € (base) + 50 € × (nombre de salons − 1). La quantité est
  mise à jour automatiquement quand on ajoute un salon.
- **Portail client** : bouton « Gérer mon abonnement » → page Stripe (changer de carte,
  factures, résiliation).
- **Activation fiable** : aujourd'hui l'app mémorise l'abonnement au retour de paiement.
  Pour une vraie multi-appareil, branche une base (Supabase) et persiste l'état depuis
  `api/webhook.js` (emplacements `TODO` déjà prévus).
- **Obligations mode Réel** : compte Stripe activé (SIRET + RIB) et mentions légales / CGV /
  politique de confidentialité accessibles sur le site. Consulte l'URSSAF / un comptable /
  la CCI pour ta situation (je ne suis pas conseiller juridique ou fiscal).
