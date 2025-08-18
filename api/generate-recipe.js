export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });

    const body = req.body || {};
    const payload = typeof body === 'string' ? JSON.parse(body) : body;

    const {
      pessoas = 2,
      tipoCozinha = "portuguesa",
      caloriasPorPessoa = 600,
      orcamentoTotal = 12,
      tipoAlimentacao = "omnívora",
      ingredientesDisponiveis = []
    } = payload || {};

    const system = "És chef português e nutricionista. Responde SEMPRE em JSON válido (UTF-8), apenas em português de Portugal.";
    const user = `Gera 1 receita com estes parâmetros:
- Pessoas: ${pessoas}
- Cozinha: ${tipoCozinha}
- Calorias por pessoa: ${caloriasPorPessoa}
- Orçamento total: ${orcamentoTotal}€
- Tipo de alimentação: ${tipoAlimentacao}
- Ingredientes disponíveis: ${ingredientesDisponiveis.join(', ')}

Formato JSON:
{
  "nome":"string",
  "tempo_prep":"string",
  "dificuldade":"Fácil|Média|Difícil",
  "ingredientes":[{"item":"string","quantidade":"string","preco": null}],
  "modo_confecao":["passo 1","passo 2"],
  "calorias_total": null,
  "curiosidade":"string"
}`;

    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user }
        ]
      })
    });

    if (!r.ok) return res.status(502).json({ error: 'Falha IA', detail: await r.text() });

    const data = await r.json();
    const text = data?.choices?.[0]?.message?.content || "{}";
    let out;
    try { out = JSON.parse(text); } catch { out = text; }
    return res.status(200).json(out);
  } catch (e) {
    return res.status(500).json({ error: e?.message || 'Erro desconhecido' });
  }
}