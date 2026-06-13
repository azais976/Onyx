// ============================================================
// POINT D'ENTRÉE + ADAPTATEURS
// 1) window.storage : stockage local (localStorage, préfixe bl:)
//    App.jsx l'utilise via sget/sset/sdel/slist.
// 2) Redirection des appels IA api.anthropic.com -> /api/chat
//    (la clé reste côté serveur Vercel, jamais dans le navigateur).
// ============================================================
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

// --- 1) window.storage (localStorage) ---
const PREFIX = 'bl:';
if (typeof window !== 'undefined' && !window.storage) {
  window.storage = {
    get(key) {
      try { const v = localStorage.getItem(PREFIX + key); return v ? JSON.parse(v) : null; }
      catch { return null; }
    },
    set(key, val) {
      try { localStorage.setItem(PREFIX + key, JSON.stringify(val)); } catch {}
    },
    delete(key) {
      try { localStorage.removeItem(PREFIX + key); } catch {}
    },
    list() {
      try {
        return Object.keys(localStorage)
          .filter(k => k.startsWith(PREFIX))
          .map(k => k.slice(PREFIX.length));
      } catch { return []; }
    },
  };
}

// --- 2) Redirection des appels IA vers le proxy serveur /api/chat ---
if (typeof window !== 'undefined' && !window.__aiPatched) {
  window.__aiPatched = true;
  const origFetch = window.fetch.bind(window);
  window.fetch = (url, opts = {}) => {
    try {
      const u = typeof url === 'string' ? url : (url?.url || '');
      if (u.includes('api.anthropic.com')) {
        // On renvoie le corps {model, system, messages} tel quel au proxy,
        // qui ajoute la clé API côté serveur.
        return origFetch('/api/chat', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: opts.body,
        });
      }
    } catch {}
    return origFetch(url, opts);
  };
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
