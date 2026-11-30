// Live check of the FFVB results site, run daily by GitHub Actions
// (.github/workflows/manchette-ffvb.yml). It fails when the pages can no
// longer be read the way the app expects, so a fix can ship before users
// notice. It only checks structure, so it also passes during the off-season.
//
//   npx tsx scripts/check-ffvb.ts
import { decodeHtmlBytes } from '../src/ffvb/encoding';
import { parseRows } from '../src/ffvb/html';
import { parseEntityHome, parsePlanning, parsePoulePage, parseSeason, RESU_BASE } from '../src/ffvb/parse';
import { clubUrl, entityHomeUrl, pouleUrl, weekUrl } from '../src/ffvb/urls';

const problems: string[] = [];
const notes: string[] = [];

async function get(url: string): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': 'Manchette-check' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return decodeHtmlBytes(new Uint8Array(await res.arrayBuffer()));
    } catch (e) {
      if (attempt >= 3) throw new Error(`${url}: ${(e as Error).message}`);
      await new Promise((r) => setTimeout(r, 5000 * attempt));
    }
  }
}

function checkPoule(label: string, html: string, saison: string) {
  const page = parsePoulePage(html, saison);
  const rows = parseRows(html);
  const rawMatches = rows.filter((r) =>
    r.cells.some((c, i) => /^[A-Z0-9]{2,5}\d{3}$/.test(c.text) && /^\d{1,2}\/\d{1,2}/.test(r.cells[i + 1]?.text ?? '')),
  ).length;
  const rawStandings = rows.filter((r) => /^\d+\.$/.test(r.cells[0]?.text ?? '') && r.cells.length > 10 && r.cells[1]?.text).length;
  const matches = page.groups.flatMap((g) => g.rounds.flatMap((r) => r.matches));
  const standings = page.groups.flatMap((g) => g.standings);
  if (!page.title) problems.push(`${label}: titre introuvable`);
  if (rawMatches !== matches.length) problems.push(`${label}: ${rawMatches} lignes de match, ${matches.length} lues`);
  if (rawStandings !== standings.length) problems.push(`${label}: ${rawStandings} lignes de classement, ${standings.length} lues`);
  if (/Journ[ée]e\s*\d/.test(html) && matches.length === 0) problems.push(`${label}: journées présentes mais aucun match lu`);
  const bad = matches.filter((m) => !m.home || !m.away || (m.played && m.sets.length === 0 && m.scoreHome! + m.scoreAway! > 0));
  if (bad.length) problems.push(`${label}: ${bad.length} matchs incomplets (ex. ${bad[0].code})`);
  notes.push(`${label}: ${page.groups.length} groupe(s), ${standings.length} équipes classées, ${matches.length} matchs`);
  return page;
}

async function main() {
  const season = parseSeason(await get(`${RESU_BASE}planning_club.php`));
  if (!season) problems.push('Saison introuvable sur planning_club.php');
  const saison = season ?? '';
  notes.push(`Saison publiée : ${saison}`);

  for (const codent of ['AALNV', 'ABCCS', 'LIIDF']) {
    const html = await get(entityHomeUrl(codent, saison));
    const home = parseEntityHome(html);
    const items = home.groups.flatMap((g) => g.items);
    const rawLinks = (html.match(/vbspo_calendrier\.php\?[^'"]*(poule|division)=/g) ?? []).length;
    if (rawLinks > 0 && items.length === 0) problems.push(`${codent}: ${rawLinks} liens de compétition mais aucun lu`);
    notes.push(`${codent} (${home.title}): ${home.groups.length} compétitions, ${items.length} poules`);
    for (const item of items.filter((i) => i.ref.poule).slice(0, 2)) {
      checkPoule(`${codent}/${item.ref.poule}`, await get(pouleUrl(item.ref)), saison);
    }
  }

  const week = parsePlanning(await get(weekUrl('ABCCS', saison)));
  if (!week.from || !week.to) problems.push('Programme de la semaine : dates introuvables');
  notes.push(`Semaine nationale ${week.from} → ${week.to}: ${week.sections.length} compétitions`);

  const club = parsePlanning(await get(clubUrl('0946784')));
  if (!club.title || !club.from) problems.push('Programme de club : titre ou dates introuvables');
  notes.push(`Programme de club « ${club.title} » : ${club.sections.length} compétitions`);
}

main()
  .catch((e) => problems.push(`Erreur : ${(e as Error).message}`))
  .finally(() => {
    console.log(notes.map((n) => `- ${n}`).join('\n'));
    if (problems.length) {
      console.log(`\nProblèmes :\n${problems.map((p) => `- ${p}`).join('\n')}`);
      process.exitCode = 1;
    } else {
      console.log('\nOK : le site de la FFVB est lu correctement.');
    }
  });
