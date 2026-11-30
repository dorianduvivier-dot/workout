// The FFVB site prints competition names in capitals and often without
// accents ("CHAMPIONNAT PRE-NATIONAL SENIOR FEMININ : POULE A"). These
// helpers turn them into readable French sentence case.

const ACCENTED: Record<string, string> = {
  feminin: 'féminin', feminine: 'féminine', feminins: 'féminins', feminines: 'féminines',
  regional: 'régional', regionale: 'régionale', regionaux: 'régionaux', regionales: 'régionales',
  departemental: 'départemental', departementale: 'départementale',
  departementaux: 'départementaux', departementales: 'départementales',
  elite: 'élite', pre: 'pré', delegations: 'délégations', equipe: 'équipe', equipes: 'équipes',
  ecole: 'école', ete: 'été', reserve: 'réserve', federale: 'fédérale', federal: 'fédéral',
  '1ere': '1re', '2eme': '2e', '3eme': '3e', '1er': '1er', generale: 'générale', general: 'général',
  dhiver: "d'hiver", phase: 'phase',
};

const UPPER = new Set([
  'idf', 'ffvb', 'lnv', 'cdf', 'vsgc', 'ssa', 'fdme', 'n1', 'n2', 'n3', 'n2f', 'n2m', 'n3f', 'n3m',
  'psg', 'ucpa', 'cd', 'vb', 'vbc', 'asso', 'ufolep', 'ugsel', 'unss', 'ffsu', 'ffh', 'ffsa', 'pva',
]);

// Proper nouns that keep their capital (brands of the professional leagues...).
const PROPER: Record<string, string> = {
  france: 'France', volstar: 'Volstar', saforelle: 'Saforelle', alterna: 'Alterna', marmara: 'Marmara',
  spikeligue: 'SpikeLigue', supercoupe: 'Supercoupe', masters: 'Masters', paris: 'Paris', ultramarin: 'ultramarin',
  "compet'lib": "Compet'Lib", outremer: 'outre-mer', europe: 'Europe',
};

const SMALL = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'et', 'en', 'au', 'aux', 'a', 'à', 'sur']);

function fixWord(word: string, first: boolean): string {
  if (!word) return word;
  // Already mixed case (e.g. "#VolleySourd", "BEZIERS Volley") — keep it.
  if (/[a-zà-ÿ]/.test(word) && /[A-Z]/.test(word.slice(1))) return word;
  const lower = word.toLowerCase();
  const core = lower.replace(/^[("'«#]+|[)"'»:,.!?]+$/g, '');
  let out: string;
  if (/^\d+x\d+$/.test(core)) out = lower;
  else if (UPPER.has(core) || /\d/.test(core) || core.length === 1) out = lower.toUpperCase();
  else if (ACCENTED[core]) out = lower.replace(core, ACCENTED[core]);
  else if (PROPER[core]) out = lower.replace(core, PROPER[core]);
  else out = lower;
  if (/^\d+(ere|eme|er|re|e)$/.test(core)) out = lower.replace(core, ACCENTED[core] ?? core);
  if (first && !SMALL.has(core)) out = out.charAt(0).toUpperCase() + out.slice(1);
  return out;
}

/** "CHAMPIONNAT PRE-NATIONAL SENIOR FEMININ : POULE A" → "Championnat pré-national senior féminin : poule A" */
export function niceTitle(input: string): string {
  const s = input.replace(/\s+/g, ' ').trim();
  if (!s) return s;
  // Mostly lowercase already: leave it alone.
  const letters = s.replace(/[^A-Za-zÀ-ÿ]/g, '');
  const uppers = s.replace(/[^A-ZÀ-Þ]/g, '');
  if (letters.length > 0 && uppers.length / letters.length < 0.6) return s;
  let capitalizeNext = true;
  return s
    .split(/(\s+|-)/)
    .map((part) => {
      if (/^\s+$/.test(part) || part === '-') return part;
      const out = fixWord(part, capitalizeNext);
      capitalizeNext = /[:]$/.test(part);
      return out;
    })
    .join('')
    .replace(/ - ([a-zà-ÿ])/g, (_, c: string) => ` - ${c.toUpperCase()}`);
}

/** "Journée 07" → "J7" */
export function shortRound(name: string): string {
  const m = /(\d+)/.exec(name);
  return m ? `J${parseInt(m[1], 10)}` : name;
}
