// Outils de langue : notation des phrases, kana → romaji, comparaison de réponses.
//
// Notation utilisée dans les données du cours (une seule chaîne par phrase) :
//   私{わたし} は 学生{がくせい} です。
// - les espaces séparent les mots (ce sont les « tuiles » des exercices) ;
// - 漢字{lecture} donne la lecture en kana d'un groupe de kanji (ou de chiffres) ;
// - ^ en début de mot : nom propre, majuscule en romaji (^田中{たなか}) ;
// - '-' dans un mot : tiret en romaji seulement (^田中{たなか}-さん → Tanaka-san) ;
// - '_' : empêche la fusion des voyelles longues (湖{みず_うみ} → mizuumi).

const READING_RE = /([0-9０-９A-Za-z㐀-鿿豈-﫿々〆ヶ]+)\{([^}]+)\}/g;
const PUNCT_RE = /[。、？！?!,.「」『』…～〜：:；;（）()・"]/g;
const PUNCT_ROMAJI = { '。': '.', '、': ',', '？': '?', '！': '!', '?': '?', '!': '!', ',': ',', '.': '.', '「': '“', '」': '”', '『': '“', '』': '”', '…': '…', '～': '~', '〜': '~', '：': ':', ':': ':', '（': '(', '）': ')', '(': '(', ')': ')', '・': ' ', '"': '"', '；': ';', ';': ';' };

const SPECIAL_TOKENS = {
  'は': 'wa', 'へ': 'e', 'を': 'o',
  'には': 'niwa', 'では': 'dewa', 'とは': 'towa', 'へは': 'ewa', 'からは': 'karawa',
  'までは': 'madewa', 'のは': 'nowa', 'ては': 'tewa', 'じゃは': 'jawa', 'にも': 'nimo',
  'こんにちは': 'konnichiwa', 'こんばんは': 'konbanwa', 'それでは': 'soredewa', 'では、': 'dewa,',
};

const DIGRAPHS = {
  'きゃ': 'kya', 'きゅ': 'kyu', 'きょ': 'kyo', 'しゃ': 'sha', 'しゅ': 'shu', 'しょ': 'sho',
  'ちゃ': 'cha', 'ちゅ': 'chu', 'ちょ': 'cho', 'にゃ': 'nya', 'にゅ': 'nyu', 'にょ': 'nyo',
  'ひゃ': 'hya', 'ひゅ': 'hyu', 'ひょ': 'hyo', 'みゃ': 'mya', 'みゅ': 'myu', 'みょ': 'myo',
  'りゃ': 'rya', 'りゅ': 'ryu', 'りょ': 'ryo', 'ぎゃ': 'gya', 'ぎゅ': 'gyu', 'ぎょ': 'gyo',
  'じゃ': 'ja', 'じゅ': 'ju', 'じょ': 'jo', 'ぢゃ': 'ja', 'ぢゅ': 'ju', 'ぢょ': 'jo',
  'びゃ': 'bya', 'びゅ': 'byu', 'びょ': 'byo', 'ぴゃ': 'pya', 'ぴゅ': 'pyu', 'ぴょ': 'pyo',
  'ふぁ': 'fa', 'ふぃ': 'fi', 'ふぇ': 'fe', 'ふぉ': 'fo', 'ふゅ': 'fyu',
  'てぃ': 'ti', 'でぃ': 'di', 'とぅ': 'tu', 'どぅ': 'du', 'でゅ': 'dyu', 'てゅ': 'tyu',
  'うぃ': 'wi', 'うぇ': 'we', 'うぉ': 'wo', 'いぇ': 'ye',
  'しぇ': 'she', 'じぇ': 'je', 'ちぇ': 'che', 'つぁ': 'tsa', 'つぃ': 'tsi', 'つぇ': 'tse', 'つぉ': 'tso',
  'ゔぁ': 'va', 'ゔぃ': 'vi', 'ゔぇ': 've', 'ゔぉ': 'vo', 'くぁ': 'kwa', 'ぐぁ': 'gwa',
};

const MONO = {
  'あ': 'a', 'い': 'i', 'う': 'u', 'え': 'e', 'お': 'o',
  'か': 'ka', 'き': 'ki', 'く': 'ku', 'け': 'ke', 'こ': 'ko',
  'さ': 'sa', 'し': 'shi', 'す': 'su', 'せ': 'se', 'そ': 'so',
  'た': 'ta', 'ち': 'chi', 'つ': 'tsu', 'て': 'te', 'と': 'to',
  'な': 'na', 'に': 'ni', 'ぬ': 'nu', 'ね': 'ne', 'の': 'no',
  'は': 'ha', 'ひ': 'hi', 'ふ': 'fu', 'へ': 'he', 'ほ': 'ho',
  'ま': 'ma', 'み': 'mi', 'む': 'mu', 'め': 'me', 'も': 'mo',
  'や': 'ya', 'ゆ': 'yu', 'よ': 'yo',
  'ら': 'ra', 'り': 'ri', 'る': 'ru', 'れ': 're', 'ろ': 'ro',
  'わ': 'wa', 'ゐ': 'i', 'ゑ': 'e', 'を': 'o', 'ん': 'n',
  'が': 'ga', 'ぎ': 'gi', 'ぐ': 'gu', 'げ': 'ge', 'ご': 'go',
  'ざ': 'za', 'じ': 'ji', 'ず': 'zu', 'ぜ': 'ze', 'ぞ': 'zo',
  'だ': 'da', 'ぢ': 'ji', 'づ': 'zu', 'で': 'de', 'ど': 'do',
  'ば': 'ba', 'び': 'bi', 'ぶ': 'bu', 'べ': 'be', 'ぼ': 'bo',
  'ぱ': 'pa', 'ぴ': 'pi', 'ぷ': 'pu', 'ぺ': 'pe', 'ぽ': 'po',
  'ゔ': 'vu', 'ぁ': 'a', 'ぃ': 'i', 'ぅ': 'u', 'ぇ': 'e', 'ぉ': 'o', 'ゃ': 'ya', 'ゅ': 'yu', 'ょ': 'yo', 'ゎ': 'wa',
};

const MACRON = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' };

export function kataToHira(s) {
  return s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
}
export function hiraToKata(s) {
  return s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
}

// Romanise une chaîne de kana (Hepburn, voyelles longues avec macron).
// Marqueurs : '_' frontière (bloque les voyelles longues), '-' tiret visible en romaji.
function romanize(src) {
  const h = kataToHira(src);
  const m = [];
  for (let i = 0; i < h.length; i++) {
    const two = h.slice(i, i + 2);
    if (DIGRAPHS[two]) { m.push({ r: DIGRAPHS[two] }); i++; continue; }
    const c = h[i];
    if (c === 'っ') m.push({ sokuon: true });
    else if (c === 'ー') m.push({ long: true });
    else if (c === '_') m.push({ b: true });
    else if (c === '-') m.push({ hy: true });
    else if (PUNCT_ROMAJI[c] !== undefined) m.push({ p: PUNCT_ROMAJI[c] });
    else if (MONO[c] !== undefined) m.push({ r: MONO[c], n: c === 'ん' });
    else m.push({ p: c });
  }
  const nextSyl = i => { for (let j = i + 1; j < m.length; j++) { if (m[j].b) continue; return m[j]; } return null; };
  const out = [];
  let canMerge = false;
  for (let i = 0; i < m.length; i++) {
    const x = m[i];
    if (x.b) { canMerge = false; continue; }
    if (x.hy) { out.push('-'); canMerge = false; continue; }
    if (x.p !== undefined) { out.push(x.p); canMerge = false; continue; }
    if (x.sokuon) {
      const nx = nextSyl(i);
      if (nx && nx.r && /^[bcdfghjkmnprstvwz]/.test(nx.r)) out.push(nx.r.startsWith('ch') ? 't' : nx.r[0]);
      canMerge = false; continue;
    }
    if (x.long) {
      if (out.length) {
        const p = out[out.length - 1], v = p.slice(-1);
        if (MACRON[v]) out[out.length - 1] = p.slice(0, -1) + MACRON[v];
      }
      canMerge = false; continue;
    }
    let r = x.r;
    if (x.n) {
      const nx = nextSyl(i);
      if (nx && nx.r && /^[aiueoy]/.test(nx.r)) r = "n'";
      out.push(r); canMerge = false; continue;
    }
    if (canMerge) {
      const p = out[out.length - 1], pv = p.slice(-1);
      if ((pv === 'o' && (r === 'u' || r === 'o')) || (pv === 'u' && r === 'u') ||
          (pv === 'a' && r === 'a') || (pv === 'e' && r === 'e')) {
        out[out.length - 1] = p.slice(0, -1) + MACRON[pv];
        canMerge = false; continue;
      }
    }
    out.push(r); canMerge = true;
  }
  return out.join('');
}

export function toRomaji(kana) { return romanize(kana); }

function stripMarks(s) { return s.replace(/[\^_\-]/g, ''); }

function parseToken(raw) {
  let tok = raw;
  const proper = tok.startsWith('^');
  if (proper) tok = tok.slice(1);
  const segs = [];
  let last = 0;
  tok.replace(READING_RE, (m, base, reading, idx) => {
    if (idx > last) segs.push({ raw: tok.slice(last, idx) });
    segs.push({ raw: base, rr: reading });
    last = idx + m.length;
    return m;
  });
  if (last < tok.length) segs.push({ raw: tok.slice(last) });
  for (const s of segs) { s.t = stripMarks(s.raw); if (s.rr) s.r = stripMarks(s.rr); }
  const text = segs.map(s => s.t).join('');
  const kana = segs.map(s => s.r || s.t).join('');
  const bare = kana.replace(PUNCT_RE, '');
  let romaji;
  // particule seule (は, へ, を…) — mais pas un mot en kanji lu « は » comme 歯{は}
  if (SPECIAL_TOKENS[bare] !== undefined && !segs.some(sg => sg.rr)) {
    romaji = SPECIAL_TOKENS[bare];
    const lead = kana.match(/^[「『（(～〜]+/);
    const trail = kana.match(/[。、？！?!,.」』…）)]+$/);
    if (lead) romaji = lead[0].split('').map(c => PUNCT_ROMAJI[c] || '').join('') + romaji;
    if (trail) romaji += trail[0].split('').map(c => PUNCT_ROMAJI[c] || '').join('');
  } else {
    // la frontière kanji / okurigana bloque la fusion des voyelles (思{おも}う → omou)
    romaji = romanize(segs.map(s => s.rr || s.raw).join('_'));
  }
  romaji = romaji.replace(/\s+/g, ' ').trim();
  if (proper) romaji = capitalize(romaji);
  const clean = text.replace(PUNCT_RE, '');
  return { raw, segs, text, kana, romaji, clean, cleanKana: bare, proper };
}

export function capitalize(s) {
  const i = s.search(/[a-zāīūēō]/i);
  if (i < 0) return s;
  return s.slice(0, i) + s[i].toUpperCase() + s.slice(i + 1);
}

const cache = new Map();

// Analyse une phrase du cours. Renvoie { src, tokens, text, kana, romaji }.
export function parse(src, { sentence = null } = {}) {
  const key = src + '\u0000' + sentence;
  if (cache.has(key)) return cache.get(key);
  const tokens = src.trim().split(/\s+/).filter(Boolean).map(parseToken);
  const text = tokens.map(t => t.text).join('');
  const kana = tokens.map(t => t.kana).join(' ');
  let romaji = tokens.map(t => t.romaji).join(' ')
    .replace(/\s+([.,?!…:;”)])/g, '$1')
    .replace(/([“(])\s+/g, '$1');
  const isSentence = sentence ?? (/[。？！?!]$/.test(text) || (/…$/.test(text) && tokens.length >= 3));
  if (isSentence && !/^[～〜]/.test(text)) romaji = capitalize(romaji).replace(/([.!?]\s+)([a-zāīūēō])/g, (m, a, b) => a + b.toUpperCase());
  const res = { src, tokens, text, kana, romaji, isSentence };
  cache.set(key, res);
  return res;
}

// Mots « tuiles » d'une phrase (sans ponctuation), pour reconstituer une phrase.
export function tiles(parsed) {
  return parsed.tokens.filter(t => t.clean).map((t, i) => ({ ...t, idx: i }));
}

// ---------- Comparaison de réponses ----------

export function normJa(s) {
  return kataToHira((s || '').normalize('NFKC'))
    .replace(/[\s　]/g, '')
    .replace(/[。、？！?!,.「」『』…～〜：:；;（）()・"'ー-]/g, m => (m === 'ー' ? 'ー' : ''))
    .toLowerCase();
}

export function levenshtein(a, b) {
  a = [...a]; b = [...b];
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

export function ratio(a, b) {
  if (!a && !b) return 1;
  if (!a || !b) return 0;
  return 1 - levenshtein(a, b) / Math.max([...a].length, [...b].length);
}

// Score de prononciation : meilleure ressemblance entre ce que la reconnaissance vocale
// a compris (plusieurs hypothèses) et la phrase attendue (écriture naturelle ou kana).
export function speechScore(heardList, parsed) {
  const targets = [normJa(parsed.text), normJa(parsed.kana)];
  let best = 0, bestHeard = heardList[0] || '';
  for (const h of heardList) {
    const n = normJa(h);
    for (const t of targets) {
      // tolère « です » / « ですか » oubliés en fin de phrase par la reconnaissance
      const r = Math.max(ratio(n, t), ratio(n.replace(/[かね]$/, ''), t.replace(/[かね]$/, '')) - 0.05);
      if (r > best) { best = r; bestHeard = h; }
    }
  }
  return { score: Math.max(0, Math.min(1, best)), heard: bestHeard };
}

// Romaji saisi au clavier → forme canonique tolérante (macrons, Kunrei, apostrophes…).
export function canonRomaji(s) {
  let x = (s || '').toLowerCase()
    .replace(/ā/g, 'aa').replace(/ī/g, 'ii').replace(/ū/g, 'uu').replace(/ē/g, 'ee').replace(/ō/g, 'ou')
    .replace(/â/g, 'aa').replace(/î/g, 'ii').replace(/û/g, 'uu').replace(/ê/g, 'ee').replace(/ô/g, 'ou')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z]/g, '');
  x = x.replace(/oo/g, 'ou').replace(/oh(?=[^aiueo]|$)/g, 'ou')
    .replace(/sy/g, 'sh').replace(/si/g, 'shi').replace(/shhi/g, 'shi')
    .replace(/ty/g, 'ch').replace(/ti/g, 'chi').replace(/chhi/g, 'chi')
    .replace(/tu/g, 'tsu').replace(/tssu/g, 'tsu')
    .replace(/hu/g, 'fu').replace(/zi/g, 'ji').replace(/zy/g, 'j').replace(/jy/g, 'j').replace(/dy/g, 'j')
    .replace(/wo/g, 'o').replace(/nn/g, 'n').replace(/m(?=[bp])/g, 'n');
  return x;
}

export function checkRomaji(input, parsed) {
  const a = canonRomaji(input);
  const b = canonRomaji(parsed.romaji);
  if (!a) return { ok: false, close: false };
  if (a === b) return { ok: true, close: false };
  const d = levenshtein(a, b);
  return { ok: d <= (b.length > 6 ? 1 : 0), close: d <= 2, dist: d };
}

// Le japonais n'a pas de pluriel ni d'article : utile pour les messages.
export const SCRIPT_MODES = ['romaji', 'both', 'kana', 'kanji'];
