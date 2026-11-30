import { type Cell, type Row, parseRows, queryOf, stripNoise, textOf } from './html';
import type {
  EntityHome,
  Match,
  MenuGroup,
  PlanningPage,
  PlanningSection,
  PouleGroup,
  PoulePage,
  PouleRef,
  Round,
  Standing,
} from './types';

export const RESU_BASE = 'https://www.ffvbbeach.org/ffvbapp/resu/';

const CODE_RE = /^[A-Z0-9]{2,5}\d{3}$/;
const DATE_RE = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/;
const TIME_RE = /^(\d{1,2})[:hH](\d{2})$/;
const SCORE_RE = /^\d{1,2}$/;
const SEASON_RE = /^\d{4}\/\d{4}$/;

export function absoluteUrl(href: string, base = RESU_BASE): string {
  const h = href.trim();
  if (/^https?:\/\//i.test(h)) return h;
  if (h.startsWith('//')) return 'https:' + h;
  if (h.startsWith('/')) return 'https://www.ffvbbeach.org' + h;
  let b = base.endsWith('/') ? base : base.replace(/[^/]*$/, '');
  let p = h;
  for (;;) {
    if (p.startsWith('./')) p = p.slice(2);
    else if (p.startsWith('../')) {
      p = p.slice(3);
      b = b.replace(/[^/]+\/$/, '');
    } else break;
  }
  return b + p;
}

/** Season string ("2026/2027") for a given day. A season starts in August. */
export function seasonFor(day: Date = new Date()): string {
  const y = day.getFullYear();
  const start = day.getMonth() >= 7 ? y : y - 1;
  return `${start}/${start + 1}`;
}

function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/** Poule code from a match code: "PFAA031" → "PFA", "D1F055" → "D1F". */
export function pouleOfMatch(code: string): string {
  return code.slice(0, 3);
}

interface DateContext {
  from?: string;
  to?: string;
  saison?: string;
}

export function parseDate(text: string, ctx: DateContext = {}): string {
  const m = DATE_RE.exec(text.trim());
  if (!m) return '';
  const d = parseInt(m[1], 10);
  const mo = parseInt(m[2], 10);
  let y: number;
  if (m[3]) {
    y = parseInt(m[3], 10);
    if (y < 100) y += 2000;
    if (ctx.saison && SEASON_RE.test(ctx.saison)) {
      const start = parseInt(ctx.saison.slice(0, 4), 10);
      // Placeholders such as "01/01/00" mean the date is not set yet.
      if (y < start - 1 || y > start + 2) return '';
      // Fix year typos ("07/03/26" in season 2026/2027 is March 2027).
      y = mo >= 8 ? start : start + 1;
    }
  } else if (ctx.from && ctx.to) {
    const fy = parseInt(ctx.from.slice(0, 4), 10);
    const fm = parseInt(ctx.from.slice(5, 7), 10);
    const ty = parseInt(ctx.to.slice(0, 4), 10);
    y = mo >= fm ? fy : ty;
  } else {
    const season = ctx.saison && SEASON_RE.test(ctx.saison) ? ctx.saison : seasonFor();
    const start = parseInt(season.slice(0, 4), 10);
    y = mo >= 8 ? start : start + 1;
  }
  return `${y}-${pad(mo)}-${pad(d)}`;
}

function frDateToIso(text: string): string {
  const m = /(\d{2})\/(\d{2})\/(\d{4})/.exec(text);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
}

function cleanReferees(t: string): string {
  return t
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean)
    .join(' / ');
}

function cleanPoints(t: string): string {
  const m = /^(\d{1,3})\s*[-:]\s*(\d{1,3})$/.exec(t.trim());
  if (!m) return t.trim();
  return `${parseInt(m[1], 10)}-${parseInt(m[2], 10)}`;
}

function scoresheetOf(row: Row): string | undefined {
  const action = row.forms.find((a) => /ffvolley_fdme\.php|lnv\.fr\/pdf/i.test(a));
  return action ? absoluteUrl(action) : undefined;
}

function rowInputs(row: Row): Record<string, string> {
  const out: Record<string, string> = {};
  for (const c of row.cells) Object.assign(out, c.inputs);
  return out;
}

/** Index of the match code cell, or -1 when the row is not a match. */
function matchStart(cells: Cell[]): number {
  for (let i = 0; i < Math.min(cells.length - 5, 3); i++) {
    if (CODE_RE.test(cells[i].text) && DATE_RE.test(cells[i + 1].text)) return i;
  }
  return -1;
}

export function parseMatchRow(row: Row, ctx: DateContext = {}): Match | null {
  const cells = row.cells;
  const i = matchStart(cells);
  if (i < 0) return null;
  const code = cells[i].text;
  const timeText = cells[i + 2]?.text ?? '';
  const tm = TIME_RE.exec(timeText);
  const match: Match = {
    code,
    date: parseDate(cells[i + 1].text, ctx),
    time: tm ? `${pad(parseInt(tm[1], 10))}:${tm[2]}` : '',
    home: cells[i + 3]?.text ?? '',
    away: cells[i + 5]?.text ?? '',
    played: false,
    sets: [],
    poule: pouleOfMatch(code),
  };
  const rest = cells.slice(i + 6);
  if (rest.length >= 2 && SCORE_RE.test(rest[0].text) && SCORE_RE.test(rest[1].text)) {
    const sh = parseInt(rest[0].text, 10);
    const sa = parseInt(rest[1].text, 10);
    match.played = true;
    match.scoreHome = sh;
    match.scoreAway = sa;
    if (rest[0].bg === '#CC0000' && rest[1].bg !== '#CC0000') match.winner = 'home';
    else if (rest[1].bg === '#CC0000' && rest[0].bg !== '#CC0000') match.winner = 'away';
    else if (rest[0].bg || rest[1].bg) match.winner = null;
    else match.winner = sh > sa ? 'home' : sa > sh ? 'away' : null;
    let setsDone = false;
    let pointsDone = false;
    for (const c of rest.slice(2)) {
      const t = c.text;
      if (!t) continue;
      const looksPoints = /^\d{1,3}\s*[-:]\s*\d{1,3}$/.test(t);
      if (!setsDone && /\d+\s*:\s*\d+/.test(t) && !(looksPoints && c.cls.startsWith('liensuite4'))) {
        match.sets = t
          .split(/\s*[,;]\s*/)
          .map((s) => s.replace(/\s+/g, ''))
          .filter((s) => /^\d+:\d+$/.test(s));
        setsDone = true;
      } else if (!pointsDone && looksPoints) {
        match.totalPoints = cleanPoints(t);
        pointsDone = true;
      } else if (!match.referees) {
        match.referees = cleanReferees(t);
      }
    }
  } else {
    const texts = rest.map((c) => c.text).filter(Boolean);
    if (texts[0]) match.venue = texts[0];
    if (texts[1]) match.referees = cleanReferees(texts[1]);
  }
  const sheet = scoresheetOf(row);
  if (sheet) match.scoresheetUrl = sheet;
  const inputs = rowInputs(row);
  const codent = inputs.codent || inputs.cdf_codent || (sheet ? queryOf(sheet).codent : undefined);
  if (codent) match.codent = codent;
  return match;
}

// ---------------------------------------------------------------- standings

function isStandingsHeader(row: Row): boolean {
  const texts = row.cells.map((c) => c.text);
  return texts.includes('Points') && texts.includes('Jou.');
}

function num(t: string | undefined): number {
  if (!t) return 0;
  const n = parseInt(t, 10);
  return Number.isFinite(n) ? n : 0;
}

function parseStandingRow(row: Row, columns: string[]): Standing | null {
  const cells = row.cells;
  if (cells.length < 4) return null;
  const rm = /^(\d+)\.?$/.exec(cells[0].text);
  if (!rm || !cells[1].text) return null;
  const s: Standing = {
    rank: parseInt(rm[1], 10),
    team: cells[1].text,
    points: 0,
    played: 0,
    won: 0,
    lost: 0,
    forfeits: 0,
    setsFor: 0,
    setsAgainst: 0,
    setRatio: '',
    pointsFor: 0,
    pointsAgainst: 0,
    pointRatio: '',
    breakdown: {},
  };
  for (let j = 2; j < Math.min(columns.length, cells.length); j++) {
    const col = columns[j];
    const v = cells[j].text;
    switch (col) {
      case 'Points': s.points = num(v); break;
      case 'Jou.': s.played = num(v); break;
      case 'Gag.': s.won = num(v); break;
      case 'Per.': s.lost = num(v); break;
      case 'F.': s.forfeits = num(v); break;
      case 'Set.P': s.setsFor = num(v); break;
      case 'Set.C': s.setsAgainst = num(v); break;
      case 'Coeff.S': s.setRatio = v; break;
      case 'Pts.P': s.pointsFor = num(v); break;
      case 'Pts.C': s.pointsAgainst = num(v); break;
      case 'Coeff.P': s.pointRatio = v; break;
      default:
        if (/^\d-\d$/.test(col) && v) s.breakdown[col] = num(v);
    }
  }
  const inputs = rowInputs(row);
  if (inputs.equipe) s.teamIndex = inputs.equipe;
  if (inputs.poule) s.poule = inputs.poule;
  if (inputs.cnclub) s.club = inputs.cnclub;
  for (const c of cells) {
    const site = c.links.find((l) => /site du club/i.test(l.title) && l.href);
    if (site) {
      let href = site.href.trim().split(/\s+/)[0];
      if (href.startsWith('//')) href = 'https:' + href;
      else if (!/^https?:/i.test(href)) href = 'https://' + href;
      s.website = href;
    }
  }
  return s;
}

function journeeOf(row: Row): { round: string; group?: string } | null {
  if (row.cells.length === 0 || row.cells.length > 2) return null;
  const t = row.cells[0].text;
  const m = /^(Journ[ée]e\s*\d*)\s*(?:-\s*(.*))?$/i.exec(t);
  if (!m) return null;
  return { round: m[1].trim(), group: m[2]?.trim() || undefined };
}

function titleOf(rows: Row[]): string {
  for (const r of rows) {
    for (const c of r.cells) {
      if (c.cls === 'titreblanc' && c.text && c.text !== '-') return c.text;
    }
  }
  return '';
}

export function parsePoulePage(html: string, saison?: string): PoulePage {
  const rows = parseRows(html);
  const groups: PouleGroup[] = [];
  let group: PouleGroup | null = null;
  let round: Round | null = null;
  let columns: string[] | null = null;
  const ctx: DateContext = { saison };

  const newGroup = (): PouleGroup => {
    const g: PouleGroup = { columns: [], standings: [], rounds: [] };
    groups.push(g);
    round = null;
    return g;
  };

  for (const row of rows) {
    if (isStandingsHeader(row)) {
      group = newGroup();
      columns = row.cells.map((c) => c.text);
      group.columns = columns;
      continue;
    }
    if (columns && group && group.rounds.length === 0) {
      const st = parseStandingRow(row, columns);
      if (st) {
        group.standings.push(st);
        if (!group.poule && st.poule) group.poule = st.poule;
        continue;
      }
    }
    const j = journeeOf(row);
    if (j) {
      if (!group) group = newGroup();
      if (j.group && !group.name) group.name = j.group;
      round = { name: j.round, matches: [] };
      group.rounds.push(round);
      continue;
    }
    const m = parseMatchRow(row, ctx);
    if (m) {
      if (!group) group = newGroup();
      if (!round) {
        round = { name: '', matches: [] };
        group.rounds.push(round);
      }
      m.round = (round as Round).name || undefined;
      (round as Round).matches.push(m);
      if (!group.poule) group.poule = m.poule;
    }
  }
  return {
    title: titleOf(rows),
    groups: groups.filter((g) => g.standings.length > 0 || g.rounds.length > 0),
  };
}

// ------------------------------------------------------------- entity home

const SKIP_GROUPS = new Set(['Compétitions', 'Competitions', 'Adressiers', 'Contacts']);

export function parseEntityHome(html: string): EntityHome {
  const clean = stripNoise(html);
  const titleMatch = /class=['"]?titreblanc['"]?[^>]*>([^<]+)</i.exec(clean);
  const home: EntityHome = { title: titleMatch ? textOf(titleMatch[1]) : '', groups: [] };
  const start = clean.indexOf('id="menu"');
  if (start < 0) return home;
  const menu = clean.slice(start);
  const re = /<a\s+href=(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi;
  let current: MenuGroup | null = null;
  let inContacts = false;
  let m: RegExpExecArray | null;
  while ((m = re.exec(menu))) {
    const href = m[2];
    const label = textOf(m[3]);
    if (href === '#') {
      inContacts = label === 'Contacts';
      if (SKIP_GROUPS.has(label)) {
        current = null;
        continue;
      }
      current = { name: label, items: [] };
      home.groups.push(current);
      continue;
    }
    if (inContacts) {
      if (href.startsWith('mailto:')) home.email = href.slice(7);
      else if (/^https?:/i.test(href) && !home.website) home.website = href;
      continue;
    }
    if (!current || !/vbspo_calendrier\.php/i.test(href)) continue;
    const q = queryOf(href);
    let text = label;
    let code: string | undefined;
    if (q.poule && text.startsWith(q.poule + ' ')) {
      code = q.poule;
      text = text.slice(q.poule.length + 1).trim();
    }
    if (/\bTEST\b/.test(text) && /^TS/.test(q.poule ?? '')) continue;
    current.items.push({
      label: text,
      code,
      ref: {
        saison: q.saison ?? '',
        codent: q.codent ?? '',
        poule: q.poule ?? '',
        division: q.division || undefined,
        tour: q.tour || undefined,
      },
    });
  }
  home.groups = home.groups.filter((g) => g.items.length > 0);
  return home;
}

// ---------------------------------------------------------------- planning

function refFromLink(href: string): { ref?: Partial<PouleRef>; external?: string } {
  if (/vbspo_calendrier\.php/i.test(href)) {
    const q = queryOf(href);
    return {
      ref: {
        saison: q.saison,
        codent: q.codent,
        poule: q.poule ?? '',
        division: q.division || undefined,
        tour: q.tour || undefined,
      },
    };
  }
  const idx = /\/(seniors|jeunes)\/(\d{4})-(\d{4})\/index_([a-z0-9]{3})\.htm/i.exec(href);
  if (idx) {
    return {
      ref: {
        saison: `${idx[2]}/${idx[3]}`,
        codent: idx[1].toLowerCase() === 'seniors' ? 'ABCCS' : 'ACJEUNES',
        poule: idx[4].toUpperCase(),
      },
    };
  }
  if (/^https?:/i.test(href)) return { external: href };
  return {};
}

export function parsePlanning(html: string): PlanningPage {
  const rows = parseRows(html);
  const page: PlanningPage = { title: titleOf(rows), from: '', to: '', sections: [] };
  let saison = '';
  for (const r of rows) {
    for (const c of r.cells) {
      if (!page.from) {
        const m = /du (\d{2}\/\d{2}\/\d{4}) au (\d{2}\/\d{2}\/\d{4})/.exec(c.text);
        if (m) {
          page.from = frDateToIso(m[1]);
          page.to = frDateToIso(m[2]);
        }
      }
      if (!page.weekRef && c.inputs.date_jour) page.weekRef = c.inputs.date_jour;
      const s = c.inputs.saison || c.inputs.cal_saison;
      if (!saison && s && SEASON_RE.test(s)) saison = s;
    }
  }
  const ctx: DateContext = { from: page.from, to: page.to, saison };
  let section: PlanningSection | null = null;
  for (const row of rows) {
    const head = row.cells.find((c) => c.cls === 'titrepoule');
    if (head) {
      let title = head.text;
      let code: string | undefined;
      const cm = /^([A-Z0-9]{3}) - (.+)$/.exec(title);
      if (cm) {
        code = cm[1];
        title = cm[2];
      }
      section = { title, matches: [] };
      for (const c of row.cells) {
        for (const l of c.links) {
          const { ref, external } = refFromLink(l.href);
          if (ref) {
            const merged: PouleRef = { saison, codent: '', poule: code ?? '' };
            if (ref.saison) merged.saison = ref.saison;
            if (ref.codent) merged.codent = ref.codent;
            if (ref.poule) merged.poule = ref.poule;
            if (ref.division) merged.division = ref.division;
            if (ref.tour) merged.tour = ref.tour;
            section.ref = merged;
          }
          if (external) section.externalUrl = external;
        }
      }
      if (code && !section.ref) section.ref = { saison, codent: '', poule: code };
      page.sections.push(section);
      continue;
    }
    const m = parseMatchRow(row, ctx);
    if (!m) continue;
    if (!section) {
      section = { title: '', matches: [] };
      page.sections.push(section);
    }
    const level = row.cells[0] && !CODE_RE.test(row.cells[0].text) ? row.cells[0].text : '';
    if (level && !section.level) section.level = level;
    if (!m.codent && section.externalUrl && /lnv\.fr/i.test(section.externalUrl)) m.codent = 'AALNV';
    section.matches.push(m);
  }
  // Fill in poule references that could only be inferred from the matches.
  for (const s of page.sections) {
    const first = s.matches[0];
    if (!first) continue;
    const codent = s.ref?.codent || first.codent || '';
    for (const m of s.matches) if (!m.codent && codent) m.codent = codent;
    if (!s.ref || !s.ref.codent) {
      s.ref = {
        saison: s.ref?.saison || saison,
        codent,
        poule: s.ref?.poule || first.poule || '',
        division: s.ref?.division,
        tour: s.ref?.tour,
      };
    }
  }
  return page;
}

/** Season currently published by the site ("2026/2027"), read from any page's forms. */
export function parseSeason(html: string): string | null {
  const re = /name=["']?(?:cal_saison|wss_saison|saison)["']?\s+value=["']?(\d{4}\/\d{4})/gi;
  const m = re.exec(html);
  return m ? m[1] : null;
}
