// Audio : voix japonaise du téléphone (synthèse vocale), reconnaissance de la parole, enregistrement.

const synth = window.speechSynthesis;
let voices = [];
let listeners = [];

const FEMALE = /kyoko|o-?ren|nanami|ayumi|haruka|sayaka|mizuki|aoi|shiori|mayu|google|female|女性|hikari|misaki|sakura/i;
const MALE = /otoya|hattori|keita|ichiro|daichi|naoki|male|男性|kenji|takumi/i;

function quality(v) {
  const n = v.name;
  let q = 0;
  if (/premium/i.test(n)) q += 50;
  if (/enhanced|améliorée|natural|neural|online/i.test(n)) q += 40;
  if (/google/i.test(n)) q += 25;
  if (/kyoko|otoya|nanami|keita/i.test(n)) q += 15;
  if (v.localService) q += 3;
  return q;
}

let voicesSig = '';
function loadVoices() {
  if (!synth) return;
  const all = synth.getVoices() || [];
  // Samsung / Chrome Android écrivent parfois « ja_JP » ; iOS liste certaines voix deux fois.
  const seen = new Set();
  const list = all.filter(v => /^ja([-_]|$)/i.test(v.lang || '')).filter(v => {
    const key = v.name + '|' + v.lang.replace('_', '-').toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((a, b) => quality(b) - quality(a));
  const sig = list.map(v => v.voiceURI + '|' + v.name).join(',');
  if (sig === voicesSig) return;
  voicesSig = sig;
  voices = list;
  listeners.forEach(f => f(voices));
}

// Relit la liste des voix (par ex. au retour des réglages du téléphone).
export function refreshVoices() { loadVoices(); }

if (synth) {
  loadVoices();
  try { synth.addEventListener('voiceschanged', loadVoices); } catch (e) { synth.onvoiceschanged = loadVoices; }
  // Certains navigateurs (iOS) complètent la liste tardivement, sans événement : on relit pendant ~15 s.
  let tries = 0;
  const poll = setInterval(() => { loadVoices(); if (++tries > 30) clearInterval(poll); }, 500);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') loadVoices(); });
}

export const ttsSupported = !!synth && typeof SpeechSynthesisUtterance !== 'undefined';
export function jaVoices() { return voices; }
export function onVoices(f) { listeners.push(f); if (voices.length) f(voices); }
export function voiceGender(v) { return MALE.test(v.name) ? 'm' : FEMALE.test(v.name) ? 'f' : '?'; }

let prefs = { voice: null, rate: 0.95, slowRate: 0.6 };
export function setAudioPrefs(p) { prefs = { ...prefs, ...p }; }

function chooseVoice(gender) {
  if (!voices.length) return null;
  const main = voices.find(v => v.voiceURI === prefs.voice || v.name === prefs.voice) || voices[0];
  if (!gender) return main;
  const g = voiceGender(main);
  if (g === gender || g === '?') return main;
  // une autre voix du bon genre, si le téléphone en a une
  return voices.find(v => voiceGender(v) === gender) || main;
}

let current = null;
let unlocked = false;

// À appeler lors d'un premier geste de l'utilisateur (iOS exige un toucher pour parler).
export function unlockAudio() {
  if (unlocked || !ttsSupported) return;
  unlocked = true;
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch (e) { /* rien */ }
}

// Prononce un texte japonais. Renvoie une promesse résolue à la fin.
export function speak(text, { slow = false, gender = null, rate = null, pitch = null } = {}) {
  return new Promise(resolve => {
    if (!ttsSupported || !text) return resolve(false);
    const busy = synth.speaking || synth.pending;
    try { synth.cancel(); } catch (e) { /* rien */ }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    const v = chooseVoice(gender);
    if (v) u.voice = v;
    u.rate = rate ?? (slow ? prefs.slowRate : prefs.rate);
    // Une seule voix disponible : on varie un peu la hauteur pour distinguer les personnages.
    if (pitch != null) u.pitch = pitch;
    else if (gender && v && voiceGender(v) !== gender) {
      const g = voiceGender(v);
      if (g !== '?') u.pitch = gender === 'm' ? 0.8 : 1.2;
      // genre inconnu (voix « Japonais » d'Android) : léger écart pour distinguer les personnages
      else if (voices.length === 1) u.pitch = gender === 'm' ? 0.85 : 1.1;
    }
    let done = false;
    const finish = ok => { if (done) return; done = true; clearTimeout(timer); if (current === u) current = null; resolve(ok); };
    u.onend = () => finish(true);
    u.onerror = () => finish(false);
    current = u; // évite que Chrome jette l'objet en cours de lecture
    const est = 1500 + text.length * (slow ? 420 : 260);
    const timer = setTimeout(() => finish(true), est + 4000);
    // Chrome ignore parfois une phrase lancée juste après cancel() : petit délai dans ce cas.
    if (busy) setTimeout(() => { if (current === u) synth.speak(u); }, 80);
    else synth.speak(u);
  });
}

export function stopSpeaking() { try { synth?.cancel(); } catch (e) { /* rien */ } current = null; }
export function isSpeaking() { return !!(synth && synth.speaking); }

// ---------- Reconnaissance de la parole ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const recognitionSupported = !!SR;

// Écoute une phrase en japonais. Résout { alts: [...], error }.
export function listen({ maxMs = 9000 } = {}) {
  let rec;
  let stopFn = () => {};
  const promise = new Promise(resolve => {
    if (!SR) return resolve({ alts: [], error: 'unsupported' });
    rec = new SR();
    rec.lang = 'ja-JP';
    rec.interimResults = false;
    rec.maxAlternatives = 5;
    rec.continuous = false;
    let alts = [], error = null, settled = false;
    const end = () => { if (settled) return; settled = true; clearTimeout(t); resolve({ alts, error: alts.length ? null : (error || 'no-speech') }); };
    rec.onresult = e => {
      const r = e.results[e.results.length - 1];
      alts = [];
      for (let i = 0; i < r.length; i++) if (r[i].transcript) alts.push(r[i].transcript);
    };
    rec.onerror = e => { error = e.error || 'error'; };
    rec.onend = end;
    const t = setTimeout(() => { try { rec.stop(); } catch (e) { end(); } }, maxMs);
    stopFn = () => { try { rec.stop(); } catch (e) { end(); } };
    try { rec.start(); } catch (e) { error = 'start'; end(); }
  });
  return { promise, stop: () => stopFn() };
}

// ---------- Enregistrement (pour s'écouter et comparer) ----------
export const recordSupported = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

export async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const types = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg'];
  const mimeType = types.find(t => MediaRecorder.isTypeSupported?.(t));
  const mr = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
  const chunks = [];
  mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  mr.start();
  return {
    stop: () => new Promise(resolve => {
      mr.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunks, { type: mr.mimeType || mimeType || 'audio/webm' });
        resolve(URL.createObjectURL(blob));
      };
      try { mr.stop(); } catch (e) { stream.getTracks().forEach(t => t.stop()); resolve(null); }
    }),
  };
}

let playing = null;
export function playUrl(url) {
  return new Promise(resolve => {
    try { playing?.pause(); } catch (e) { /* rien */ }
    const a = new Audio(url);
    playing = a;
    a.onended = () => resolve(true);
    a.onerror = () => resolve(false);
    a.play().catch(() => resolve(false));
  });
}

// Plateforme, pour donner les bons conseils sur les voix.
export function platform() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  if (/Mac/.test(ua)) return 'mac';
  return 'other';
}

// Aucune voix japonaise trouvée.
export function audioHelp() {
  const p = platform();
  if (p === 'ios') return 'Sur iPhone, la voix japonaise de base est intégrée au système. Si elle n’apparaît pas : redémarre l’appli (ferme-la complètement). Si tu as téléchargé une voix japonaise « améliorée » ou « premium », supprime-la dans Réglages → Accessibilité → Contenu énoncé → Voix → Japonais : sur iPhone, la version téléchargée peut faire disparaître la voix de base pour les sites web.';
  if (p === 'android') return 'Sur Android : Paramètres → cherche « Synthèse vocale » → moteur préféré : celui de Google → ⚙️ → Installer les données vocales → Japonais. Reviens ensuite dans Hanasō.';
  if (p === 'mac') return 'Sur Mac : Réglages Système → Accessibilité → Contenu énoncé → Voix du système → Gérer les voix → Japonais. Ou utilise Chrome, qui a une voix japonaise intégrée.';
  return 'Utilise Chrome ou Edge (voix japonaises intégrées), ou installe une voix japonaise dans les réglages de synthèse vocale de ton système.';
}

// Pourquoi une seule voix, et comment en changer.
export function voiceChoiceHelp() {
  const p = platform();
  if (p === 'ios') return {
    why: 'Sur iPhone, Apple ne laisse pas les sites et les applis web utiliser les voix que tu télécharges (« améliorée », « premium ») : seules les voix de base sont proposées, quel que soit le navigateur. Ce n’est malheureusement pas réglable dans Hanasō.',
    how: 'Si la voix sonne mal ou a disparu depuis un téléchargement, supprime la voix japonaise téléchargée (Réglages → Accessibilité → Contenu énoncé → Voix → Japonais) : la voix de base devrait revenir.',
  };
  if (p === 'android') return {
    why: 'Sur Android, Chrome ne propose qu’une voix par langue : celle choisie dans les réglages du téléphone. C’est donc là que tu la changes, et Hanasō l’utilise aussitôt.',
    how: 'Paramètres → cherche « Synthèse vocale » → choisis le moteur de Google → ⚙️ → Installer les données vocales → Japonais → touche la voix que tu préfères (I, II, III ou IV : écoute-les avec ▶︎). Reviens ensuite dans Hanasō et appuie sur « Tester ».',
  };
  return {
    why: 'Ton navigateur ne propose qu’une voix japonaise.',
    how: 'Chrome et Edge proposent souvent plusieurs voix japonaises de bonne qualité.',
  };
}
