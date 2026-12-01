(function () {
if (!window.THREE) return;
const T = THREE;

// ---------- Uycha, robot oynasi, gap pufagi ----------
const st = document.createElement('style');
st.textContent = `
#house{position:fixed;left:8px;width:100px;height:100px;z-index:3;cursor:pointer}
#house svg{width:100%;height:100%;display:block}
#snd{position:absolute;right:-4px;bottom:-4px;width:30px;height:30px;border:0;border-radius:50%;background:#1b212b;color:#fff;font-size:14px;cursor:pointer;box-shadow:0 2px 6px #0007}
#rbox{position:fixed;left:0;top:0;width:200px;height:200px;z-index:4;pointer-events:none;transition:transform 1s cubic-bezier(.55,0,.25,1)}
#rbox canvas{width:100%;height:100%;display:block}
#rbox.sleeping canvas{pointer-events:auto;cursor:pointer}
#bub{position:fixed;z-index:7;transform:translate(-50%,-100%);max-width:230px;padding:9px 13px;border-radius:16px;background:#fff;color:#14181f;font:600 15px/1.25 system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .3s,left 1s,top 1s;text-align:center}
#bub.on{opacity:1}
#bub.z{background:none;color:#cfe3ff;font-size:22px;letter-spacing:5px;animation:zz 2.6s ease-in infinite}
@keyframes zz{0%{opacity:0;margin-top:8px}40%{opacity:1}100%{opacity:0;margin-top:-18px}}`;
document.head.appendChild(st);

const house = document.createElement('div');
house.id = 'house';
house.innerHTML = '<svg viewBox="0 0 116 116"><path d="M6 52 58 8l52 44z" fill="#2f7fe0"/><path d="M6 52 58 8l52 44" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round" opacity=".8"/><rect x="14" y="52" width="88" height="58" rx="6" fill="#26303f"/><path d="M30 110V70a28 28 0 0 1 56 0v40z" fill="#0d1118"/><circle cx="58" cy="30" r="6" fill="#ffd45a"/></svg><button id="snd" aria-label="Xurrak ovozi">🔊</button>';
const box = document.createElement('div'); box.id = 'rbox';
const bub = document.createElement('div'); bub.id = 'bub';
document.body.append(house, box, bub);
const sheetEl = document.getElementById('sheet');
const st2 = document.createElement('style');
st2.textContent = '#mic{position:fixed;right:12px;top:calc(132px + env(safe-area-inset-top,0px));width:58px;height:58px;border:0;border-radius:50%;background:#5ab0ff;color:#06121f;font-size:26px;z-index:5;box-shadow:0 2px 12px #0008;cursor:pointer}#mic.on{background:#ff5a4f;color:#fff;animation:pl 1s infinite}@keyframes pl{50%{box-shadow:0 0 0 16px #ff5a4f33}}';
document.head.appendChild(st2);
const mic = document.createElement('button');
mic.id = 'mic'; mic.textContent = '🎤'; mic.setAttribute('aria-label', 'Robotga ovoz bilan gapirish');
document.body.appendChild(mic);

// ---------- Three.js sahna ----------
const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(200, 200);
box.appendChild(renderer.domElement);
const scene = new T.Scene();
const cam = new T.PerspectiveCamera(30, 1, .1, 50);
cam.position.set(0, .5, 5.6); cam.lookAt(0, .5, 0);
scene.add(new T.HemisphereLight(0xffffff, 0x6f8fb8, .95));
const sun = new T.DirectionalLight(0xffffff, 1.15); sun.position.set(2, 3, 4); scene.add(sun);
const rim = new T.PointLight(0x5ab0ff, 1.2, 12); rim.position.set(-3, 2, -2); scene.add(rim);

const white = new T.MeshStandardMaterial({ color: 0xf2f5fa, roughness: .3, metalness: .15 });
const grey = new T.MeshStandardMaterial({ color: 0x8fa0b5, roughness: .5, metalness: .4 });
const dark = new T.MeshStandardMaterial({ color: 0x0c1017, roughness: .15, metalness: .7 });
const glow = new T.MeshStandardMaterial({ color: 0x7fd0ff, emissive: 0x4fb8ff, emissiveIntensity: 1.1 });
const pink = new T.MeshStandardMaterial({ color: 0xff9bb0, emissive: 0xff6f91, emissiveIntensity: .35 });
const sph = r => new T.SphereGeometry(r, 32, 24);
function mesh(g, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o;
}

const robot = new T.Group(); scene.add(robot);
const body = mesh(sph(.42), white, 0, .1, 0, 1, 1.05, .9);
body.add(mesh(sph(.07), glow, 0, .12, .43));
robot.add(body);

const head = new T.Group(); head.position.y = .95; robot.add(head);
head.add(mesh(sph(.5), white, 0, 0, 0, 1.1, .95, 1));
head.add(mesh(sph(.42), dark, 0, .01, .3, 1.08, .8, .62));
const eyes = new T.Group(); eyes.position.set(0, .05, .54); head.add(eyes);
[-.17, .17].forEach(x => eyes.add(mesh(sph(.075), glow, x, 0, 0, 1, 1.35, .5)));
const mouth = mesh(new T.TorusGeometry(.075, .016, 8, 20, Math.PI), glow, 0, -.1, .56);
mouth.rotation.z = Math.PI; head.add(mouth);
[-.3, .3].forEach(x => head.add(mesh(sph(.055), pink, x, -.08, .5, 1, .7, .3)));
[-.55, .55].forEach(x => { const e = mesh(new T.CylinderGeometry(.11, .11, .1, 24), glow, x, 0, 0); e.rotation.z = Math.PI / 2; head.add(e); });
head.add(mesh(new T.CylinderGeometry(.015, .015, .22, 8), grey, 0, .58, 0));
const ball = mesh(sph(.06), glow, 0, .72, 0); head.add(ball);

function arm(x) {
  const g = new T.Group(); g.position.set(x, .3, 0);
  g.add(mesh(sph(.09), grey));
  g.add(mesh(new T.CapsuleGeometry(.075, .2, 6, 14), white, 0, -.2));
  g.add(mesh(sph(.1), white, 0, -.4));
  const f = mesh(new T.ConeGeometry(.04, .14, 12), glow, 0, -.52); f.rotation.x = Math.PI; g.add(f);
  robot.add(g); return g;
}
const armL = arm(-.5), armR = arm(.5);
function leg(x) {
  const g = new T.Group(); g.position.set(x, -.28, 0);
  g.add(mesh(new T.CapsuleGeometry(.08, .14, 6, 14), white, 0, -.12));
  g.add(mesh(sph(.12), grey, 0, -.3, .04, 1, .6, 1.4));
  robot.add(g); return g;
}
const legL = leg(-.18), legR = leg(.18);
const halo = mesh(new T.CircleGeometry(.5, 32), new T.MeshBasicMaterial({ color: 0x5ab0ff, transparent: true, opacity: .22 }), 0, -.8, 0);
halo.rotation.x = -Math.PI / 2; robot.add(halo);

// ---------- Holat va joylashuv ----------
let mode = 'sleep', curMod = null, talkUntil = 0, bubTimer, thinking = false;
const POSE = { left: [-1.57, .2], 'slight left': [-2.36, .2], 'sharp left': [-.8, .2],
  right: [-.2, 1.57], 'slight right': [-.2, 2.36], 'sharp right': [-.2, .8], straight: [-3.14, 3.14], uturn: [-3.14, 3.14] };
const SAY = { left: 'Chapga buriling', right: "O'ngga buriling", 'slight left': 'Biroz chapga oling', 'slight right': "Biroz o'ngga oling",
  'sharp left': 'Keskin chapga buriling', 'sharp right': "Keskin o'ngga buriling", straight: "To'g'ri yuring", uturn: 'Orqaga qayriling' };
const place = (cx, cy, s) => {
  box.style.transform = `translate(${cx - 100}px,${cy - 100}px) scale(${s})`;
  bub.style.left = cx + 'px'; bub.style.top = (cy - 92 * s) + 'px';
};
function layout() {
  // Uycha pastki chap burchakda (qidiruv paneli ustida), robot uning yonida
  const h = innerHeight, sh = !sheetEl || sheetEl.style.display === 'none' ? 0 : sheetEl.offsetHeight;
  const top = h - sh - 14 - 100;
  house.style.top = top + 'px';
  const p = { sleep: [58, top + 68, .38], idle: [150, top + 20, .55], point: [140, top - 6, .72] }[mode];
  place(...p);
}
function say(text, ms, quiet) {
  if (!quiet) speak(text); ms = Math.max(ms, text.length * 90);
  bub.className = 'on'; bub.textContent = text; talkUntil = performance.now() + ms;
  clearTimeout(bubTimer); bubTimer = setTimeout(() => { if (mode === 'sleep') zzz(); else bub.className = ''; }, ms);
}
function zzz() { bub.className = 'on z'; bub.textContent = 'Z z z'; }
function setMode(m, mod) {
  mode = m; curMod = mod || null; box.classList.toggle('sleeping', m === 'sleep'); layout();
  if (m === 'sleep') { clearTimeout(bubTimer); zzz(); } else if (bub.classList.contains('z')) bub.className = '';
}
const wake = () => mode === 'sleep' && setMode('idle');
const sleep = () => mode !== 'sleep' && setMode('sleep');
addEventListener('resize', layout);
if (window.ResizeObserver && sheetEl) new ResizeObserver(layout).observe(sheetEl);
[house, renderer.domElement].forEach(el => el.addEventListener('click', e => {
  if (e.target.id === 'snd') return;
  if (mode === 'sleep') { wake(); say('Salom! Men yordamga tayyorman', 3000); } else sleep();
}));

// ---------- Xurrak ovozi ----------
let ac = null, soundOn = true, voice = null;
function pickVoice() {
  const vs = speechSynthesis.getVoices();
  voice = vs.find(v => /^uz/i.test(v.lang)) || vs.find(v => /^tr/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
let audioEl = null, ttsOff = false, speakId = 0;
const ttsCache = new Map();
const ONES = ['', 'bir', 'ikki', 'uch', "to'rt", 'besh', 'olti', 'yetti', 'sakkiz', "to'qqiz"];
const TENS = ['', "o'n", 'yigirma', "o'ttiz", 'qirq', 'ellik', 'oltmish', 'yetmish', 'sakson', "to'qson"];
function uzNum(n) {
  if (n === 0) return 'nol';
  let r = '';
  if (n >= 1000) { const k = Math.floor(n / 1000); r += (k > 1 ? uzNum(k) + ' ' : '') + 'ming '; n %= 1000; }
  if (n >= 100) { const h = Math.floor(n / 100); r += (h > 1 ? ONES[h] + ' ' : '') + 'yuz '; n %= 100; }
  if (n >= 10) { r += TENS[Math.floor(n / 10)] + ' '; n %= 10; }
  if (n > 0) r += ONES[n];
  return r.trim();
}
// Raqamlarni o'zbekcha so'zga aylantiramiz: 250 -> "ikki yuz ellik"
const uzWords = t => t.replace(/(\d)[.,](\d)/g, '$1 butun $2').replace(/\d+/g, m => uzNum(parseInt(m, 10)));
// Turk ovozi o'zbekcha matnni to'g'riroq o'qishi uchun imlo almashtiramiz
const toTr = t => t.toLowerCase().replace(/[’‘`´ʻʼʹ]/g, "'").replace(/sh/g, 'ş').replace(/ch/g, 'ç')
  .replace(/g'/g, 'ğ').replace(/o'/g, 'o').replace(/j/g, 'c').replace(/x/g, 'h').replace(/q/g, 'k').replace(/'/g, '');
function localSpeak(text) {
  if (!('speechSynthesis' in window)) return;
  const t = uzWords(text), u = new SpeechSynthesisUtterance(voice && /^tr/i.test(voice.lang) ? toTr(t) : t);
  u.lang = voice ? voice.lang : 'uz-UZ'; if (voice) u.voice = voice; u.rate = .92;
  speechSynthesis.speak(u);
}
// Avval tabiiy o'zbek ovozi (Worker /tts, Azure), bo'lmasa telefon ovozi
async function speak(text) {
  if (!soundOn) return;
  const my = ++speakId;
  if (window.speechSynthesis) speechSynthesis.cancel();
  if (audioEl) { audioEl.pause(); audioEl = null; }
  if (!ttsOff) {
    try {
      let url = ttsCache.get(text);
      if (!url) {
        const r = await fetch(AI_URL + '/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
        if (!r.ok || !/audio/.test(r.headers.get('content-type') || '')) { ttsOff = true; throw 0; }
        url = URL.createObjectURL(await r.blob()); ttsCache.set(text, url);
      }
      if (my !== speakId) return;
      audioEl = new Audio(url); await audioEl.play(); return;
    } catch (e) { if (my !== speakId) return; }
  }
  localSpeak(text);
}
document.addEventListener('pointerdown', () => {
  if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
});
document.getElementById('snd').onclick = e => {
  e.stopPropagation(); soundOn = !soundOn; if (!soundOn) { if (window.speechSynthesis) speechSynthesis.cancel(); if (audioEl) audioEl.pause(); } e.target.textContent = soundOn ? '🔊' : '🔇';
};
setInterval(() => {
  if (!ac || !soundOn || mode !== 'sleep') return;
  const t = ac.currentTime, n = ac.sampleRate * 1.6, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(); s.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 220;
  const g = ac.createGain(); g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(.3, t + .6); g.gain.linearRampToValueAtTime(0, t + 1.5);
  s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t);
}, 3500);

// ---------- Navigatordan keladigan hodisalar ----------
let nowSaid = false;
addEventListener('routeready', () => {
  setMode('idle');
  if (window.__quietRoute) { window.__quietRoute = false; return; }  // yordamchi allaqachon javob berdi
  say("Marshrut tayyor. Yo'lga chiqamizmi?", 4000);
});
addEventListener('routecancel', () => setTimeout(sleep, 1500));
addEventListener('reroute', () => say("Yo'ldan chiqdingiz. Yangi marshrut hisoblayapman", 3500));
addEventListener('maneuver', e => {
  const { modifier, type, distance } = e.detail, rd = Math.max(10, Math.round(distance / 10) * 10);
  if (type === 'arrive') {
    if (distance < 60) { if (curMod !== 'arrive') { setMode('idle', 'arrive'); say('Manzilga yetdik', 4000); } }
    else if (distance < 250 && mode === 'sleep') setMode('idle');
    return;
  }
  const what = SAY[modifier] || "to'g'ri yuring";
  if (distance < 250) {
    if (mode !== 'point' || curMod !== modifier) { setMode('point', modifier); nowSaid = false; say(rd + ' metrdan keyin ' + what, 4500); }
    else if (distance < 60 && !nowSaid) { nowSaid = true; say('Hozir ' + what, 3000); }
  } else if (distance > 700) sleep();
  else if (mode !== 'idle') setMode('idle');
});

// ---------- Animatsiya ----------
const cur = { aL: -.2, aR: .2, hy: 0, hx: 0, eye: 1 };
const k = (a, b, s = .12) => a + (b - a) * s;
function loop(now) {
  requestAnimationFrame(loop);
  const t = now / 1000, sl = mode === 'sleep';
  let aL = -.25 + Math.sin(t * 2) * .12, aR = .25 - Math.sin(t * 2 + 1) * .12, hy = Math.sin(t * .8) * .15, hx = 0, eye = 1;
  if (sl) { aL = -.05; aR = .05; hy = 0; hx = .55; eye = .08; }
  else if (mode === 'point') {
    [aL, aR] = POSE[curMod] || POSE.straight;
    const wig = Math.sin(t * 6) * .08; aL += aL < -.5 ? wig : 0; aR += aR > .5 ? wig : 0;
    hy = /left/.test(curMod) ? -.35 : /right/.test(curMod) ? .35 : 0;
  }
  if (thinking && !sl) { hy = Math.sin(t * 4) * .5; hx = -.12; }
  if (!sl && t % 4 < .12) eye = .1;
  cur.aL = k(cur.aL, aL); cur.aR = k(cur.aR, aR); cur.hy = k(cur.hy, hy); cur.hx = k(cur.hx, hx); cur.eye = k(cur.eye, eye, .35);
  armL.rotation.z = cur.aL; armR.rotation.z = cur.aR;
  head.rotation.y = cur.hy; head.rotation.x = cur.hx; eyes.scale.y = cur.eye;
  mouth.scale.y = now < talkUntil ? .4 + Math.abs(Math.sin(t * 14)) * .9 : (sl ? .5 : 1);
  robot.position.y = -.25 + (sl ? Math.sin(t * 1.3) * .02 : Math.sin(t * 2) * .1);
  robot.rotation.y = k(robot.rotation.y, mode === 'point' && curMod === 'uturn' ? robot.rotation.y + .3 : 0, sl ? .1 : 1);
  const sw = sl ? 0 : Math.sin(t * 2) * .18;
  legL.rotation.x = sw; legR.rotation.x = -sw;
  body.scale.setScalar(1 + Math.sin(t * (sl ? 1.3 : 2)) * .02);
  halo.visible = !sl; halo.scale.setScalar(1 + Math.sin(t * 3) * .1);
  ball.material.emissiveIntensity = .8 + Math.sin(t * 4) * .4;
  renderer.render(scene, cam);
}

// ---------- Ovozli yordamchi ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
const norm = s => s.toLowerCase().replace(/[’‘`´ʻʼʹ]/g, "'").replace(/[.,!?]/g, ' ').replace(/\s+/g, ' ').trim();
const NUM = { bir: 1, ikki: 2, uch: 3, "to'rt": 4, besh: 5 };
const POI = [
  { re: /metan|propan|\bgaz\b/, name: 'metan shoxobchasi', ico: '⛽', q: 'nwr["fuel:cng"="yes"]', fb: 'CNG' },
  { re: /benzin|yoqilg|zapravka|\bazs\b/, name: "yoqilg'i shoxobchasi", ico: '⛽', q: 'nwr["amenity"="fuel"]', fb: 'fuel' },
  { re: /magazin|do'kon|dokon|market/, name: "do'kon", ico: '🛒', q: 'nwr["shop"~"supermarket|convenience|general|grocery"]', fb: 'supermarket' },
  { re: /dorixona|apteka|\bdori\b/, name: 'dorixona', ico: '💊', q: 'nwr["amenity"="pharmacy"]', fb: 'pharmacy' },
  { re: /kafe|restoran|ovqat|choyxona|oshxona/, name: 'kafe', ico: '🍽', q: 'nwr["amenity"~"cafe|restaurant|fast_food"]', fb: 'cafe' },
  { re: /bankomat|\batm\b/, name: 'bankomat', ico: '🏧', q: 'nwr["amenity"="atm"]', fb: 'atm' },
  { re: /kasalxona|shifoxona|poliklinika|klinika/, name: 'shifoxona', ico: '🏥', q: 'nwr["amenity"~"hospital|clinic"]', fb: 'hospital' },
  { re: /yuvish|moyka/, name: 'avtomoyka', ico: '🚿', q: 'nwr["amenity"="car_wash"]', fb: 'car wash' },
  { re: /servis|ta'mirlash|mexanik|vulkanizats|shinomontaj/, name: 'avtoservis', ico: '🔧', q: 'nwr["shop"~"car_repair|tyres"]', fb: 'car repair' },
  { re: /tualet|hojatxona/, name: 'tualet', ico: '🚻', q: 'nwr["amenity"="toilets"]', fb: 'toilets' },
  { re: /masjid/, name: 'masjid', ico: '🕌', q: 'nwr["amenity"="place_of_worship"]["religion"="muslim"]', fb: 'mosque' },
  { re: /\bnon\b|nonvoy/, name: 'nonvoyxona', ico: '🥖', q: 'nwr["shop"="bakery"]', fb: 'bakery' },
  { re: /\bbank\b/, name: 'bank', ico: '🏦', q: 'nwr["amenity"="bank"]', fb: 'bank' },
  { re: /parkovka|avtoturargoh/, name: 'avtoturargoh', ico: '🅿', q: 'nwr["amenity"="parking"]', fb: 'parking' }
];
const spoken = m => m < 1000 ? Math.max(10, Math.round(m / 10) * 10) + ' metr' : (m / 1000).toFixed(1).replace('.0', '') + ' kilometr';
const hoursText = h => !h ? "ish vaqti noma'lum" : h === '24/7' ? 'kechayu kunduz ochiq' : 'ish vaqti ' + h;
function radius(q) {
  const m = q.match(/(bir|ikki|uch|to'rt|besh|\d+(?:[.,]\d+)?)\s*(km|kilometr\w*|metr\w*|m\b)/);
  if (!m) return 1000;
  const n = NUM[m[1]] || parseFloat(m[1].replace(',', '.'));
  return Math.min(10000, /^m/.test(m[2]) ? n : n * 1000);
}
const OVP = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
async function ovp(body) {
  for (const u of OVP) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 9000);
    try {
      const r = await fetch(u, { method: 'POST', body: 'data=' + encodeURIComponent(body), signal: ac.signal });
      clearTimeout(t); if (r.ok) return await r.json();
    } catch (e) { clearTimeout(t); }
  }
  throw new Error('overpass');
}
async function nomi(term, c, R) {
  const dLat = R / 111000, dLng = R / (111000 * Math.cos(c[1] * Math.PI / 180));
  const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=15&bounded=1&accept-language=uz&viewbox='
    + [c[0] - dLng, c[1] + dLat, c[0] + dLng, c[1] - dLat].join(',') + '&q=' + encodeURIComponent(term);
  const d = await (await fetch(url)).json();
  return d.map(x => ({ name: x.name || '', lng: +x.lon, lat: +x.lat, hours: null, d: dist(c, [+x.lon, +x.lat]) })).sort((a, b) => a.d - b.d);
}
async function findNear(p, c, R) {
  const q = r => '[out:json][timeout:12];(' + p.q + '(around:' + r + ',' + c[1] + ',' + c[0] + '););out center 30;';
  const parse = j => j.elements.map(e => {
    const lng = e.lon != null ? e.lon : e.center.lon, lat = e.lat != null ? e.lat : e.center.lat, t = e.tags || {};
    return { name: t.name || t.brand || '', lng, lat, hours: t.opening_hours, d: dist(c, [lng, lat]) };
  }).sort((a, b) => a.d - b.d);
  try {
    let list = parse(await ovp(q(R))); const near = list.length > 0;
    if (!near) list = parse(await ovp(q(8000)));
    return { list, near };
  } catch (e) {
    let list = await nomi(p.fb, c, R); const near = list.length > 0;
    if (!near) list = await nomi(p.fb, c, 8000);
    return { list, near };
  }
}
// Qizil qo'shimcha yo'l: asosiy marshrutga tegmaydi
let sideMk = [], sideGeo = [], lastPOIs = [];
function clearSide() {
  sideMk.forEach(m => m.remove()); sideMk = []; sideGeo = [];
  for (let i = 0; i < 3; i++) { if (map.getLayer('side' + i)) map.removeLayer('side' + i); if (map.getSource('side' + i)) map.removeSource('side' + i); }
}
function drawSide() {
  sideGeo.forEach((g, i) => {
    const id = 'side' + i, data = { type: 'Feature', geometry: g };
    if (map.getSource(id)) return map.getSource(id).setData(data);
    map.addSource(id, { type: 'geojson', data });
    map.addLayer({ id, type: 'line', source: id, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ff3b30', 'line-width': 5, 'line-opacity': .9 } });
  });
}
map.on('style.load', drawSide);
function sideMarker(n, ico) {
  const el = document.createElement('div'); el.className = 'turnpin'; el.style.background = '#ff3b30'; el.textContent = ico;
  sideMk.push(new maplibregl.Marker({ element: el, rotationAlignment: 'viewport', pitchAlignment: 'viewport' }).setLngLat([n.lng, n.lat]).addTo(map));
}
async function osrm(c, to) {
  const r = await (await fetch('https://router.project-osrm.org/route/v1/driving/' + c.join(',') + ';' + to.join(',') + '?overview=full&geometries=geojson')).json();
  return r.code === 'Ok' ? r.routes[0] : null;
}
async function findPOIs(ps, q, R0) {
  let c = user;
  if (!c) { try { c = await getUser(); } catch (e) { return say('Joylashuvingizni aniqlay olmadim. Ruxsat bering', 4000); } }
  const R = R0 || radius(q);
  thinking = true; say(ps.map(p => p.name).join(' va ') + ' qidiryapman…', 3500, true);
  try {
    const found = [], none = [];
    for (const p of ps) { const r = await findNear(p, c, R); r.list.length ? found.push({ p, n: r.list[0], near: r.near }) : none.push(p.name); }
    if (!found.length) { thinking = false; return say('Yaqin atrofda ' + none.join(' va ') + ' topilmadi', 4500); }
    clearSide(); lastPOIs = [];
    const b = new maplibregl.LngLatBounds(c, c), out = [];
    for (const f of found) {
      const to = [f.n.lng, f.n.lat], rt = await osrm(c, to).catch(() => null), nm = f.n.name ? ' (' + f.n.name + ')' : '';
      if (rt) sideGeo.push(rt.geometry);
      sideMarker(f.n, f.p.ico); b.extend(to);
      lastPOIs.push({ name: f.n.name || f.p.name, cat: f.p.name, lng: to[0], lat: to[1] });
      const way = rt ? ", yo'l bilan " + spoken(rt.distance) + ', ' + Math.max(1, Math.round(rt.duration / 60)) + ' daqiqa' : '';
      out.push(f.near
        ? 'Ha, ' + f.p.name + ' ' + spoken(f.n.d) + ' masofada' + nm + way + ', ' + hoursText(f.n.hours)
        : spoken(R) + ' ichida ' + f.p.name + " yo'q, eng yaqini " + spoken(f.n.d) + ' uzoqda' + nm + way + ', ' + hoursText(f.n.hours));
    }
    drawSide(); none.forEach(n => out.push(n + ' topilmadi'));
    if (watchId === null) map.fitBounds(b, { padding: { top: 80, bottom: 280, left: 50, right: 50 } });
    thinking = false;
    say(out.join('. ') + ". Qizil chiziq bilan ko'rsatdim" + (dest ? ", asosiy yo'lingiz o'zgarmadi" : '') + '. Borish uchun boraman deng', 9000);
  } catch (e) { thinking = false; say("Qidiruv ishlamadi, qayta urinib ko'ring", 4000); }
}
function goPOI(q) {
  const pick = lastPOIs.find(o => { const x = POI.find(z => z.name === o.cat); return x && x.re.test(q); }) || lastPOIs[0];
  clearSide(); lastPOIs = [];
  say(pick.name + " uchun yo'lni o'zgartirdim", 3500); window.__quietRoute = true; setDest([pick.lng, pick.lat]);
}
function remaining() {
  if (!steps.length || !user) return say("Hozir marshrut yo'q", 3000);
  const i = Math.min(idx, steps.length - 1);
  let m = dist(user, steps[i].maneuver.location), sec = 0;
  for (let j = i; j < steps.length; j++) { m += steps[j].distance; sec += steps[j].duration; }
  say(spoken(m) + ' qoldi, taxminan ' + Math.max(1, Math.round(sec / 60)) + ' daqiqa', 4500);
}
async function goToOld(q) {
  const w = q.replace(/(^|\s)(menga|iltimos|ayting|ko'rsat\w*|yo'l\w*|marshrut\w*|chiz\w*|bor\w*|kerak\w*|ketaman|ketish|ketmoqchiman|olib|ber\w*|manzil\w*|qayerda|qaerda)(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim().split(' ');
  const last = w[w.length - 1] || '';
  if (last.length > 4) w[w.length - 1] = last.replace(/(gacha|kacha|ga|ka|qa|ni)$/, '');   // metroga -> metro
  const t = w.join(' ').trim();
  if (!t) return say('Qayerga borishingizni ayta olasizmi?', 3500);
  say(t + ' qidiryapman…', 3000, true);
  try {
    const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=uz&accept-language=uz&bounded=1&viewbox='
      + BBOX.join(',') + '&q=' + encodeURIComponent(t);
    const d = await (await fetch(url)).json();
    if (!d.length) return say(t + ' topilmadi. Boshqacha ayting', 4000);
    say(d[0].display_name.split(',')[0] + ' uchun marshrut chizdim', 4000);
    window.__quietRoute = true; setDest([parseFloat(d[0].lon), parseFloat(d[0].lat)]);
  } catch (e) { say("Qidiruv ishlamadi, qayta urinib ko'ring", 4000); }
}
function handleLocal(raw) {
  const q = norm(raw);
  say('«' + raw + '»', 2000, true);
  if (/yo'lga chiq|ketdik|boshla/.test(q)) return $('btn-go').click();
  if (/\bto'xta\b|\bto'xtat|\btoxta\b|bekor/.test(q)) { clearSide(); return $('btn-cancel').click(); }
  if (/qizil.*(o'chir|yop|olib|tozala)|tozala/.test(q)) { clearSide(); return say("Qizil chiziqni o'chirdim", 2500); }
  if (/qancha qoldi|qachon yetaman|necha daqiqa|qancha vaqt|yetib bor/.test(q)) return remaining();
  if (/soat (necha|nechchi)|vaqt necha/.test(q)) return say('Hozir soat ' + new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }), 3500);
  if (/^(salom|assalom)/.test(q)) return say('Assalomu alaykum! Men sizning navigator robotingizman. Qayerga boramiz?', 4500);
  if (/yordam|nima qila olasan|nimalar qila/.test(q)) return say("Men manzilga yo'l chizaman, yaqin atrofdan do'kon, dorixona, metan, kafe va boshqalarni topaman, qancha qolganini ayataman. Masalan: yaqin atrofda dorixona bormi", 10000);
  if (lastPOIs.length && /boraman|boramiz|shu yerga|o'sha yerga|olib bor|^ha\b|^xo'p|^mayli/.test(q)) return goPOI(q);
  const ps = POI.filter(x => x.re.test(q)).slice(0, 3);
  return ps.length ? findPOIs(ps, q) : goTo(q);
}
// ---------- Aniq manzil topish: metro bekatlari, ko'p variant, "boshqasi" ----------
const CYR = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'j',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'x',ц:'ts',ч:'ch',ш:'sh',щ:'sh',ъ:'',ы:'i',ь:'',э:'e',ю:'yu',я:'ya',ў:'o',қ:'q',ғ:'g',ҳ:'h' };
// Undoshlar "skeleti": Chilonzor = Чиланзар = Chilanzar (hammasi "clnzr")
const skel = s => s.toLowerCase().replace(/[а-яёўқғҳ]/g, c => CYR[c] || '').replace(/[’‘`´ʻʼʹ']/g, '').replace(/[^a-z]/g, '').replace(/[aeiouy]/g, '').replace(/h/g, '');
let metroCache = null, cands = [], candIdx = 0;
async function metroList() {
  if (metroCache) return metroCache;
  const j = await ovp('[out:json][timeout:20];(nwr["station"="subway"](' + [BBOX[1], BBOX[0], BBOX[3], BBOX[2]].join(',') + '););out center 200;');
  metroCache = j.elements.map(e => {
    const t = e.tags || {};
    return { names: [t.name, t['name:uz'], t['name:ru'], t['name:en'], t.alt_name, t.official_name].filter(Boolean),
      lng: e.lon != null ? e.lon : e.center.lon, lat: e.lat != null ? e.lat : e.center.lat };
  });
  return metroCache;
}
async function candidates(t) {
  const isMetro = /metro|metri|bekat|stansiya/.test(t);
  const name = t.replace(/\b(metro\w*|metri\w*|bekat\w*|stansiya\w*)/g, ' ').replace(/\s+/g, ' ').trim();
  const out = [], me = user;
  if (isMetro && name) {
    try {
      const k = skel(name);
      (await metroList()).filter(m => m.names.some(n => skel(n) === k))
        .forEach(m => out.push({ label: name + ' metro bekati', lng: m.lng, lat: m.lat }));
    } catch (e) { /* Nominatim bilan davom etamiz */ }
  }
  if (out.length < 3) {
    const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&countrycodes=uz&accept-language=uz&bounded=1&viewbox='
      + BBOX.join(',') + '&q=' + encodeURIComponent(t);
    const d = await (await fetch(url)).json();
    d.map(x => ({ label: x.display_name.split(',').slice(0, 2).join(','), lng: +x.lon, lat: +x.lat,
        rank: isMetro && /railway|station|subway/.test(x.category + ' ' + x.type) ? 0 : 1 }))
      .sort((a, b) => a.rank - b.rank || (me ? dist(me, [a.lng, a.lat]) - dist(me, [b.lng, b.lat]) : 0))
      .forEach(c => out.push(c));
  }
  const uniq = [];
  out.forEach(c => { if (!uniq.some(u => dist([u.lng, u.lat], [c.lng, c.lat]) < 150)) uniq.push(c); });
  return uniq;
}
function pickCand() {
  const c = cands[candIdx];
  say(c.label + ' uchun marshrut chizdim' + (cands.length > 1 ? ". Noto'g'ri bo'lsa, boshqasi deng" : ''), 5000);
  window.__quietRoute = true; setDest([c.lng, c.lat]);
}
async function routeTo(t) {
  say(t + ' qidiryapman…', 3000, true);
  try { cands = await candidates(t); candIdx = 0; } catch (e) { return say("Qidiruv ishlamadi, qayta urinib ko'ring", 4000); }
  if (!cands.length) return say(t + ' topilmadi. Boshqacha ayting', 4000);
  pickCand();
}
function nextCand() {
  if (cands.length < 2) return say("Boshqa variant topilmadi. Joy nomini aniqroq ayting", 4000);
  candIdx = (candIdx + 1) % cands.length; pickCand();
}
async function goTo(q) {
  const w = q.replace(/(^|\s)(menga|iltimos|ayting|ko'rsat\w*|yo'l\w*|marshrut\w*|chiz\w*|bor\w*|kerak\w*|ketaman|ketish|ketmoqchiman|olib|ber\w*|manzil\w*|qayerda|qaerda)(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim().split(' ');
  const last = w[w.length - 1] || '';
  if (last.length > 4) w[w.length - 1] = last.replace(/(gacha|kacha|ga|ka|qa|ni)$/, '');   // metroga -> metro
  const t = w.join(' ').trim();
  if (!t) return say('Qayerga borishingizni ayta olasizmi?', 3500);
  return routeTo(t);
}

// ---------- Groq (Cloudflare Worker orqali): erkin gapni tushunish ----------
const AI_URL = 'https://xarita-ai.tulaganovxolmurod4.workers.dev';
const KEY = ['metan', 'benzin', 'magazin', 'dorixona', 'kafe', 'bankomat', 'shifoxona', 'avtomoyka', 'avtoservis', 'tualet', 'masjid', 'nonvoyxona', 'bank', 'avtoturargoh'];
async function route(t) {
  say(t + ' qidiryapman…', 3000, true);
  try {
    const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=uz&accept-language=uz&bounded=1&viewbox='
      + BBOX.join(',') + '&q=' + encodeURIComponent(t);
    const d = await (await fetch(url)).json();
    if (!d.length) return say(t + ' topilmadi. Boshqacha ayting', 4000);
    say(d[0].display_name.split(',')[0] + ' uchun marshrut chizdim', 4000);
    window.__quietRoute = true; setDest([parseFloat(d[0].lon), parseFloat(d[0].lat)]);
  } catch (e) { say("Qidiruv ishlamadi, qayta urinib ko'ring", 4000); }
}
async function ask(raw) {
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000);
  const ctx = { navigating: watchId !== null, hasRoute: steps.length > 0, found: lastPOIs.map(o => o.name + ' (' + o.cat + ')') };
  try {
    const r = await fetch(AI_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: raw, ctx }), signal: ac.signal });
    clearTimeout(tm); return r.ok ? await r.json() : null;
  } catch (e) { clearTimeout(tm); return null; }
}
async function handle(raw) {
  const q = norm(raw);
  say('«' + raw + '»', 2000, true);
  if (/yo'lga chiq|ketdik|boshla/.test(q)) return $('btn-go').click();   // tezkor buyruqlar AI'siz
  if (/\bto'xta\b|\bto'xtat|\btoxta\b|bekor/.test(q)) { clearSide(); return $('btn-cancel').click(); }
  if (cands.length && /boshqasi|boshqa joy|boshqa variant|noto'g'ri|xato joy/.test(q)) return nextCand();
  thinking = true; const j = await ask(raw); thinking = false;
  if (!j || !j.action || j.action === 'none') return handleLocal(raw);   // AI ishlamasa, oddiy rejim
  switch (j.action) {
    case 'navigate': return j.place ? routeTo(String(j.place).toLowerCase()) : say(j.say || 'Qayerga boramiz?', 3500);
    case 'find': {
      const ps = (j.categories || []).map(k => POI[KEY.indexOf(k)]).filter(Boolean).slice(0, 3);
      return ps.length ? findPOIs(ps, raw, j.radius_m ? Math.min(10000, +j.radius_m) : 0) : say(j.say || 'Nimani qidiray?', 3500);
    }
    case 'remaining': return remaining();
    case 'clear': clearSide(); return say(j.say || "Qizil chiziqni o'chirdim", 2500);
    case 'start': return $('btn-go').click();
    case 'stop': clearSide(); return $('btn-cancel').click();
    case 'go_poi': return lastPOIs.length ? goPOI(q) : say('Avval joy qidirib olamiz', 3000);
    default: return say(j.say || 'Tushunmadim, qayta ayting', 7000);
  }
}
mic.onclick = () => {
  if (!SR) return say("Bu brauzer ovozni tanimaydi. Chrome'dan foydalaning", 4000);
  if (rec) { rec.stop(); return; }
  if (window.speechSynthesis) speechSynthesis.cancel();
  if (audioEl) audioEl.pause();
  if (mode === 'sleep') setMode('idle');
  rec = new SR(); rec.lang = 'uz-UZ'; rec.interimResults = false; rec.maxAlternatives = 1;
  rec.onstart = () => { mic.classList.add('on'); say('Eshitaman…', 2500, true); };
  rec.onresult = e => handle(e.results[0][0].transcript);
  rec.onerror = e => say(e.error === 'not-allowed' ? 'Mikrofonga ruxsat bering' : e.error === 'no-speech' ? 'Hech narsa eshitmadim' : "Eshitolmadim, qayta urinib ko'ring", 3500);
  rec.onend = () => { mic.classList.remove('on'); rec = null; };
  rec.start();
};

setMode('sleep'); layout(); requestAnimationFrame(loop);
})();
