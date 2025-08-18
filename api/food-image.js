export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });
    const body = req.body || {};
    const payload = typeof body === 'string' ? JSON.parse(body) : body;
    const { dishName } = payload || {};
    if (!dishName) return res.status(400).json({ error: 'dishName obrigatório' });

    const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(dishName)}&per_page=1&orientation=squarish&client_id=${process.env.UNSPLASH_ACCESS_KEY}`;
    const r = await fetch(url);
    if (!r.ok) return res.status(502).json({ error: 'Falha Unsplash', detail: await r.text() });
    const j = await r.json();
    const imageUrl = j?.results?.[0]?.urls?.regular || null;
    return res.status(200).json({ imageUrl });
  } catch (e) {
    return res.status(500).json({ error: e?.message || 'Erro desconhecido' });
  }
}