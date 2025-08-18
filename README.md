# Planeia o Tacho — Serverless Starter
Endpoints:
- POST `/api/generate-recipe` — gera receita via OpenAI
- POST `/api/food-image` — imagem via Unsplash
- POST `/api/preco` — devolve `{ preco }` com +10% via SerpAPI

Variáveis de ambiente:
- OPENAI_API_KEY
- OPENAI_MODEL (ex.: gpt-4o-mini)
- UNSPLASH_ACCESS_KEY
- SERPAPI_KEY
