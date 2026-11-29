(function () {
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const st = document.createElement('style');
st.textContent = `#mic{position:fixed;right:12px;top:calc(72px + env(safe-area-inset-top,0px));width:58px;height:58px;border:0;border-radius:50%;background:#5ab0ff;color:#06121f;font-size:26px;z-index:8;box-shadow:0 3px 12px #0008;cursor:pointer}
#mic.on{background:#ff5a4f;color:#fff;animation:pl 1s infinite}@keyframes pl{50%{box-shadow:0 0 0 14px #ff5a4f44}}`;
document.head.appendChild(st);
const btn = document.createElement('button');
btn.id = 'mic'; btn.textContent = '🎤'; btn.setAttribute('aria-label', 'Ovoz bilan buyruq berish');
document.body.appendChild(btn);

const say = (t, ms, quiet) => window.robot && window.robot.say(t, ms || 3500, quiet);
const norm = s => s.toLowerCase().replace(/[’‘`ʻʼ´]/g, "'").replace(/ç/g, 'ch').replace(/ş/g, 'sh').replace(/ı/g, 'i')
  .replace(/[.,!?«»"]/g, ' ').replace(/\s+/g, ' ').trim();

// Qidiriladigan joy turlari (OpenStreetMap teglari)
const CATS = [
  { re: /metan|propan|gaz quyish/, name: 'metan shaxobchasi', f: ['["fuel:cng"="yes"]', '["amenity"="fuel"]["name"~"metan|gaz|cng|propan",i]'] },
  { re: /benzin|yoqilg|zapravka|solyarka|ai-?\s?9\d/, name: "yoqilg'i shaxobchasi", f: ['["amenity"="fuel"]'] },
  { re: /magazin|do'kon|dukon|market/, name: 'magazin', f: ['["shop"~"^(convenience|supermarket|mall|general)$"]'] },
  { re: /dorixona|apteka/, name: 'dorixona', f: ['["amenity"="pharmacy"]'] },
  { re: /bankomat|\batm\b/, name: 'bankomat', f: ['["amenity"="atm"]'] },
  { re: /restoran|kafe|ovqatlan|choyxona/, name: 'kafe', f: ['["amenity"~"^(restaurant|cafe|fast_food)$"]'] },
  { re: /kasalxona|shifoxona|poliklinika/, name: 'shifoxona', f: ['["amenity"~"^(hospital|clinic)$"]'] }
];
const STOP = new Set(['men', 'menga', 'meni', 'manga', 'iltimos', 'kerak', 'borishim', 'boraman', 'boramiz', 'borib', 'bormoqchiman', 'bormoqchi',
  'bor', "yo'l", "yo'lni", 'yol', "ko'rsat", "ko'rsating", "ko'rsatib", "ko'rsatgin", 'korsat', 'ber', 'bering', 'olib', 'marshrut', 'chiz',
  'chizib', 'chizing', 'manzil', 'tomon', 'va', 'ga', 'ka', 'qa', 'gacha', 'yoq', 'hozir', 'shu', 'menin', 'mening']);

function radius(t) {
  const m = t.match(/(\d+(?:[.,]\d+)?)\s*(km|kilometr|metr|m\b)/);
  if (m) { const v = parseFloat(m[1].replace(',', '.')); return /^k/.test(m[2]) ? v * 1000 : v; }
  const w = t.match(/\b(bir|ikki|uch|besh)\s*(km|kilometr)/);
  return w ? { bir: 1, ikki: 2, uch: 3, besh: 5 }[w[1]] * 1000 : 1000;
}
const fmt = d => d < 1000 ? Math.max(10, Math.round(d / 10) * 10) + ' metr' : (d / 1000).toFixed(1) + ' kilometr';

async function find(cat, c, r) {
  const q = '[out:json][timeout:20];(' + cat.f.map(f => `nwr(around:${r},${c[1]},${c[0]})${f};`).join('') + ');out center 40;';
  const j = await (await fetch('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(q))).json();
  return j.elements.map(e => ({ pos: [e.lon != null ? e.lon : e.center && e.center.lon, e.lat != null ? e.lat : e.center && e.center.lat], tags: e.tags || {} }))
    .filter(x => x.pos[0] != null).map(x => ({ ...x, d: dist(x.pos, window.__me) })).sort((a, b) => a.d - b.d);
}
function openInfo(t) {
  const h = t.opening_hours;
  if (!h) return "ish vaqti noma'lum";
  if (h === '24/7') return 'u sutka davomida ochiq';
  const m = h.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
  if (!m || /[A-Za-z]{2}/.test(h.replace(/Mo-Su/g, ''))) return "ish vaqtini xaritadan tekshiring";
  const n = new Date(), cur = n.getHours() * 60 + n.getMinutes(), a = +m[1] * 60 + +m[2], b = +m[3] * 60 + +m[4];
  const open = a < b ? cur >= a && cur < b : cur >= a || cur < b;
  return open ? 'hozir ochiq' : 'hozir yopiq, ' + m[1] + ':' + m[2] + " da ochiladi";
}

async function nearby(cat, t) {
  try { window.__me = await getUser(); } catch (e) { return say('Joylashuvingizni aniqlay olmadim. Ruxsat bering', 4000); }
  const R = radius(t);
  say(cat.name + ' qidiryapman', 2500);
  try {
    let list = await find(cat, window.__me, R), far = false;
    if (!list.length) { list = await find(cat, window.__me, 15000); far = true; }
    if (!list.length) return say('Yaqin atrofda ' + cat.name + ' topilmadi', 4000);
    const p = list[0], nm = p.tags.name ? ' ' + p.tags.name : '';
    say(far
      ? `${fmt(R)} ichida ${cat.name} yo'q. Eng yaqini ${fmt(p.d)} uzoqda${nm}, ${openInfo(p.tags)}. Marshrut chizdim`
      : `Ha, ${fmt(p.d)} narida ${cat.name} bor${nm}, ${openInfo(p.tags)}. Marshrut chizdim`, 7000);
    setDest(p.pos);
  } catch (e) { say("Qidiruv ishlamadi, qayta urinib ko'ring", 4000); }
}

async function goTo(t) {
  const w = t.split(' ').filter(x => !STOP.has(x));
  if (w.length) { const l = w[w.length - 1]; if (l.length > 4) w[w.length - 1] = l.replace(/(gacha|ga|ka|qa|ni)$/, ''); }
  const q = w.join(' ').trim();
  if (!q) return say('Qayerga borishni tushunmadim. Joy nomini ayting', 4000);
  say(q + ' ni qidiryapman', 2500);
  try {
    const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=uz&accept-language=uz&bounded=1&viewbox='
      + BBOX.join(',') + '&q=' + encodeURIComponent(q);
    const r = await (await fetch(url)).json();
    if (!r.length) return say(q + " joyini topolmadim. Boshqacha ayting", 4000);
    say(q + ' ga marshrut chizyapman', 3500);
    setDest([parseFloat(r[0].lon), parseFloat(r[0].lat)]);
  } catch (e) { say("Qidiruv ishlamadi, qayta urinib ko'ring", 4000); }
}

function handle(raw) {
  const t = norm(raw);
  say('«' + raw + '»', 2500, true);
  const cat = CATS.find(c => c.re.test(t));
  return cat ? nearby(cat, t) : goTo(t);
}

// ---------- Mikrofon ----------
let rec = null, listening = false, lang = 'uz-UZ';
btn.onclick = () => {
  if (listening) { rec.stop(); return; }
  if (!SR) return say('Brauzeringiz ovozni tanimaydi. Chrome ishlating', 4000);
  if (window.speechSynthesis) speechSynthesis.cancel();
  if (window.robot) window.robot.wake();
  rec = new SR(); rec.lang = lang; rec.interimResults = false; rec.maxAlternatives = 1;
  rec.onstart = () => { listening = true; btn.classList.add('on'); say('Eshitaman…', 15000, true); };
  rec.onresult = e => handle(e.results[0][0].transcript);
  rec.onerror = e => {
    if (e.error === 'language-not-supported') { lang = 'tr-TR'; say("O'zbekcha tanish yo'q, qayta bosing", 3000); }
    else if (e.error === 'not-allowed') say('Mikrofonga ruxsat bering', 3500);
    else if (e.error === 'no-speech') say('Hech narsa eshitmadim', 2500, true);
  };
  rec.onend = () => { listening = false; btn.classList.remove('on'); };
  rec.start();
};
})();
