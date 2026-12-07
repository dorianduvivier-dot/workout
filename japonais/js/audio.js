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

function loadVoices() {
  if (!synth) return;
  const all = synth.getVoices();
  voices = all.filter(v => /^ja([-_]|$)/i.test(v.lang)).sort((a, b) => quality(b) - quality(a));
  listeners.forEach(f => f(voices));
}

if (synth) {
  loadVoices();
  if ('onvoiceschanged' in synth) synth.addEventListener?.('voiceschanged', loadVoices);
  // Certains navigateurs (iOS) chargent les voix tardivement sans événement.
  let tries = 0;
  const poll = setInterval(() => { loadVoices(); if (voices.length || ++tries > 20) clearInterval(poll); }, 300);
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
    else if (gender && v && voiceGender(v) !== gender && voiceGender(v) !== '?') u.pitch = gender === 'm' ? 0.8 : 1.2;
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

export function audioHelp() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua)) {
    return 'Sur iPhone : Réglages → Accessibilité → Contenu énoncé → Voix → Japonais, puis télécharge « Kyoko » ou « Otoya » (version améliorée de préférence). Relance ensuite l’appli.';
  }
  if (/Android/.test(ua)) {
    return 'Sur Android : Paramètres → Accessibilité (ou Système → Langues) → Synthèse vocale → Moteur Google → Installer les données vocales → Japonais. Relance ensuite l’appli.';
  }
  if (/Mac/.test(ua)) return 'Sur Mac : Réglages Système → Accessibilité → Contenu énoncé → Voix du système → Gérer les voix → Japonais. Ou utilise Chrome, qui a une voix japonaise intégrée.';
  return 'Utilise Chrome ou Edge (voix japonaises intégrées), ou installe une voix japonaise dans les réglages de synthèse vocale de ton système.';
}
