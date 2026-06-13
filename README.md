# ONYX — projet application (PWA → mobile + PC)

Projet React + Vite prêt à lancer. Il transforme ta plateforme ONYX en
**application installable sur PC et sur téléphone** (PWA), à partir d'un seul code.

---

## 1. Lancer en local (PC)

```bash
npm install
npm run dev
```
Ouvre l'adresse affichée (ex : http://localhost:5173).

Pour tester sur ton **téléphone** sur le même Wi-Fi :
```bash
npm run dev -- --host
```
puis ouvre l'adresse réseau affichée depuis le navigateur du téléphone.

---

## 2. Brancher TON code (3 petites modifs)

Le projet contient un `src/App.jsx` de démonstration. Pour mettre ton code :

1. **Colle tout ton code ONYX** dans `src/App.jsx` (remplace ce qu'il y a).
2. **En haut du fichier**, juste après la ligne `import React...`, ajoute :
   ```js
   import { sget, sset, sdel, slist, getAllByPrefix } from './storage.js';
   import { callAI } from './ai.js';
   ```
3. **Supprime** de ton code les deux blocs devenus inutiles (ils sont remplacés
   par les imports ci-dessus) :
   - le bloc `// STORAGE` (les fonctions `sget`, `sset`, `sdel`, `slist`, `getAllByPrefix`)
   - la fonction `callAI` (le bloc `// AI`)

Relance `npm run dev` : l'app tourne avec `localStorage` à la place de `window.storage`.

> ⚠️ `localStorage` est **local à chaque appareil**. Un barbier et un client
> sur deux téléphones différents ne partagent PAS les mêmes données. C'est
> parfait pour démontrer et tester, mais pour une vraie plateforme partagée,
> voir l'étape 4 (backend).

---

## 3. Installer comme une appli + build

Construire la version optimisée :
```bash
npm run build      # génère le dossier dist/
npm run preview    # pour la tester
```

Une fois en ligne (voir hébergement ci-dessous), l'app est **installable** :
- **PC (Chrome/Edge)** : icône « Installer » dans la barre d'adresse.
- **Android (Chrome)** : menu → « Ajouter à l'écran d'accueil ».
- **iPhone (Safari)** : Partager → « Sur l'écran d'accueil ».

### Héberger gratuitement (recommandé : Vercel)
1. Mets le projet sur GitHub.
2. Sur vercel.com → New Project → importe le repo.
3. Ajoute la variable d'environnement `ANTHROPIC_API_KEY` (ta clé).
   → le proxy `api/chat.js` s'occupe des appels IA, la clé reste sur le serveur.

---

## 4. L'IA (important)

La clé API ne doit **jamais** être dans le code du navigateur. Le fichier
`api/chat.js` est un **proxy** (exemple Vercel) : c'est lui qui détient la clé
et parle à Anthropic. Le front appelle `/api/chat` via `src/ai.js`.

- En local sans proxy : les appels IA échouent proprement, l'app retombe sur
  ses messages de secours (le reste fonctionne, dont la réservation par créneaux).
- Déployé sur Vercel avec `ANTHROPIC_API_KEY` : l'IA fonctionne.

---

## 5. Vraie appli native (stores) — Capacitor

Pour un `.apk` Android / une appli iOS à partir du même code :
```bash
npm install @capacitor/core @capacitor/cli
npx cap init ONYX com.barberlink.app --web-dir=dist
npm install @capacitor/android
npm run build
npx cap add android
npx cap copy
npx cap open android      # ouvre Android Studio pour générer l'APK
```
(Pour iOS : `@capacitor/ios`, un Mac avec Xcode est nécessaire.)

---

## 6. Vraie plateforme partagée — backend

Pour que tous les salons et clients voient les mêmes données depuis n'importe
quel appareil, il faut une base de données partagée. Le code est déjà prêt :
remplace **uniquement** le corps des fonctions dans `src/storage.js` par des
appels à ton API (Supabase, Firebase, ou ton propre serveur). Le reste de
l'app n'a pas besoin d'être touché.

---

## Structure

```
barberlink/
├── api/chat.js          ← proxy IA (clé API côté serveur)
├── public/              ← icônes PWA
├── src/
│   ├── App.jsx          ← TON code va ici
│   ├── storage.js       ← adaptateur stockage (localStorage → backend plus tard)
│   ├── ai.js            ← adaptateur IA (appelle le proxy)
│   └── main.jsx
├── vite.config.js       ← config + PWA
└── package.json
```
