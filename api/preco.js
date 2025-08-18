const ONE_HOUR = 60 * 60 * 1000;
const cache = new Map();
function parsePreco(txt){
  if(!txt) return null;
  const m = String(txt).match(/[\d.,]+/);
  if(!m) return null;
  const v = parseFloat(m[0].replace(/\./g,'').replace(',','.'));
  return Number.isFinite(v) ? v : null;
}
export default async function handler(req,res){
  try{
    if(req.method!=='POST') return res.status(405).json({error:'Método não permitido'});
    const body = typeof req.body==='string' ? JSON.parse(req.body) : (req.body||{});
    const { query } = body;
    if(!query) return res.status(400).json({error:'query obrigatório'});
    const now = Date.now();
    const c = cache.get(query);
    if(c && now - c.t < ONE_HOUR) return res.status(200).json({ preco: c.preco });

    const url = `https://serpapi.com/search.json?engine=google_shopping&q=${encodeURIComponent(query)}&api_key=${process.env.SERPAPI_KEY}`;
    const r = await fetch(url);
    if(!r.ok) return res.status(502).json({error:'Falha na pesquisa de preços', detail: await r.text()});
    const j = await r.json();
    const item = (j?.shopping_results||[])[0];
    const base = parsePreco(item?.price);
    if(!base) return res.status(404).json({error:'Sem preço disponível'});
    const preco = Number((base * 1.10).toFixed(2));
    cache.set(query,{t:now,preco});
    return res.status(200).json({preco});
  }catch(e){
    return res.status(500).json({error:e.message||'Erro desconhecido'});
  }
}