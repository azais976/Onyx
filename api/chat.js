// ============================================================
// PROXY IA — exemple pour Vercel (dossier /api).
// Déploie ce projet sur Vercel et ajoute la variable
// d'environnement ANTHROPIC_API_KEY dans les réglages.
// La clé reste sur le serveur, jamais exposée au navigateur.
// ============================================================
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { messages, system } = req.body;
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: system || '',
        messages,
      }),
    });
    const data = await r.json();
    const text = data.content?.[0]?.text || '';
    res.status(200).json({ text });
  } catch (e) {
    res.status(500).json({ error: 'proxy_error' });
  }
}
