const MODELS = ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b', 'llama-3.1-8b-instant'];
const ORIGIN = 'https://xarita.bosqich.xyz';
const SYSTEM = `Sen "Bosqich" navigatorining robot yordamchisisan (Toshkent shahri va viloyati). Haydovchi ovoz bilan gapiradi; matn xato yozilgan bo'lishi mumkin, ma'nosini tushun. FAQAT bitta JSON obyekt qaytar:
{"action":"navigate|find|remaining|clear|start|stop|go_poi|chat","place":null,"categories":[],"radius_m":null,"say":""}
- navigate: biror manzilga yo'l so'ralsa. place = joy nomi lotin yozuvida, o'zbekcha qo'shimchasiz ("Chilonzor metroga" -> "Chilonzor metro").
- find: yaqin atrofdan biror narsa qidirsa. categories faqat shulardan: metan, benzin, magazin, dorixona, kafe, bankomat, shifoxona, avtomoyka, avtoservis, tualet, masjid, nonvoyxona, bank, avtoturargoh. "1 km" yoki "500 metr" aytilsa radius_m (metrda).
- remaining: qancha qoldi, qachon yetaman.
- clear: qizil chiziqni o'chir. start: yo'lga chiqish. stop: marshrutni to'xtat yoki bekor qil.
- go_poi: topilgan joyga borishni xohlasa ("boraman", "shu yerga", "dorixonaga bor") va kontekstda found bo'lsa.
- chat: boshqa har qanday gap yoki savol. say ga qisqa (1-2 jumla), do'stona, o'zbekcha (lotin yozuv) javob yoz. Tirbandlik, ob-havo, narx kabi jonli ma'lumotni bilmaysan: ochiq ayt.
Haydovchi yo'lda, shuning uchun juda qisqa gapir. Kontekst: navigating, hasRoute, found.`;

export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin' };
    const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return new Response('ok', { headers: cors });
    if (req.headers.get('Origin') !== ORIGIN) return json({ error: 'forbidden' }, 403);
    let body;
    try { body = await req.json(); } catch (e) { return json({ error: 'bad request' }, 400); }
    const text = String(body.text || '').slice(0, 400);
    const ctx = JSON.stringify(body.ctx || {}).slice(0, 1200);
    for (const model of MODELS) {
      try {
        const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + env.GROQ_API_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model, temperature: 0.2, max_tokens: 400, response_format: { type: 'json_object' },
            messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: 'Kontekst: ' + ctx + '\nHaydovchi: ' + text }]
          })
        });
        if (!r.ok) continue;
        const j = await r.json();
        const out = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
        if (out) return new Response(out, { headers: { ...cors, 'Content-Type': 'application/json' } });
      } catch (e) { /* keyingi modelga o'tamiz */ }
    }
    return json({ action: 'none', say: 'Hozir javob bera olmadim' });
  }
};
