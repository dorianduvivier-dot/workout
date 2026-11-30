import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { decodeHtmlBytes } from '../src/ffvb/encoding';
import { niceTitle } from '../src/ffvb/labels';
import { absoluteUrl, parseDate, parseEntityHome, parsePlanning, parsePoulePage, parseSeason, seasonFor } from '../src/ffvb/parse';
import {
  awaitingResult,
  currentRoundIndex,
  isBye,
  findGroup,
  outcomeFor,
  results,
  scoreFor,
  standingOf,
  teamMatches,
  upcoming,
} from '../src/ffvb/team';
import { clubUrl, pouleUrl, weekUrl } from '../src/ffvb/urls';

const fixture = (name: string) =>
  decodeHtmlBytes(new Uint8Array(readFileSync(join(__dirname, 'fixtures', name))));

const NOW = new Date(2026, 10, 30, 12, 0); // 30 Nov 2026, when fixtures were captured

test('decodes windows-1252 accents', () => {
  const html = fixture('home-liidf.html');
  assert.match(html, /Compétitions/);
  assert.match(html, /CHAMPIONNAT RÉGIONAL : M18 FÉMININ 6X6/);
});

test('entity home lists competitions, poules and tours', () => {
  const home = parseEntityHome(fixture('home-liidf.html'));
  assert.equal(home.title, 'Ligue ILE-DE-FRANCE');
  const prenat = home.groups.find((g) => g.name === 'CHAMPIONNAT PRE-NATIONAL SENIOR FEMININ');
  if (!prenat) throw new Error('missing group');
  assert.deepEqual(prenat.items.map((i) => i.code), ['PFA', 'PFB']);
  assert.equal(prenat.items[0].label, 'CHAMPIONNAT PRE-NATIONAL SENIOR FEMININ : POULE A');
  assert.deepEqual(prenat.items[0].ref, {
    saison: '2026/2027', codent: 'LIIDF', poule: 'PFA', division: undefined, tour: undefined,
  });
  const m13 = home.groups.find((g) => g.name === 'CHAMPIONNAT REGIONAL : M13 FEMININ 4X4');
  if (!m13) throw new Error('missing group');
  assert.equal(m13.items[0].label, 'Tour 01');
  assert.equal(m13.items[0].ref.division, 'EBF');
  assert.equal(m13.items[0].ref.tour, '01');
  assert.equal(home.website, 'http://www.volleyidf.org/');
  assert.equal(home.email, 'ligue@volleyidf.org');
  assert.ok(!home.groups.some((g) => g.name === 'Adressiers' || g.name === 'Contacts'));
});

test('national home keeps every championship group', () => {
  const home = parseEntityHome(fixture('home-abccs.html'));
  const names = home.groups.map((g) => g.name);
  assert.ok(names.includes('MATCHES INTERNATIONAUX'));
  assert.ok(names.includes('ELITE MASCULINE'));
  assert.ok(names.includes('NATIONALE 3 MASCULINE'));
  const cup = home.groups.find((g) => g.name === 'COUPE DE FRANCE FEMININE PRO');
  assert.equal(cup?.items[0].ref.division, 'CNF');
});

test('poule page: standings and rounds', () => {
  const page = parsePoulePage(fixture('poule-liidf-pfa.html'), '2026/2027');
  assert.equal(page.title, 'PFA - CHAMPIONNAT PRE-NATIONAL SENIOR FEMININ : POULE A');
  assert.equal(page.groups.length, 1);
  const g = page.groups[0];
  assert.equal(g.poule, 'PFA');
  assert.equal(g.standings.length, 10);
  const first = g.standings[0];
  assert.equal(first.rank, 1);
  assert.equal(first.team, 'VINCENNES VOLLEY CLUB 2');
  assert.equal(first.points, 17);
  assert.equal(first.played, 7);
  assert.equal(first.won, 6);
  assert.equal(first.lost, 1);
  assert.equal(first.setsFor, 20);
  assert.equal(first.setsAgainst, 7);
  assert.equal(first.setRatio, '2.857');
  assert.equal(first.pointsFor, 603);
  assert.deepEqual(first.breakdown, { '3-0': 4, '3-2': 2, '2-3': 1 });
  assert.equal(first.teamIndex, '6');
  assert.equal(first.club, '0946784');
  assert.equal(first.website, 'https://www.vincennesvolleyclub.com');

  assert.equal(g.rounds[0].name, 'Journée 01');
  const m1 = g.rounds[0].matches[0];
  assert.deepEqual(
    { ...m1, scoresheetUrl: undefined },
    {
      code: 'PFAA001', date: '2026-10-04', time: '16:00',
      home: 'PARIS AMICALE CAMOU 1', away: 'VOLLEY 6', played: true,
      scoreHome: 3, scoreAway: 0, winner: 'home', sets: ['25:19', '25:6', '26:24'],
      totalPoints: '76-49', referees: 'TRANCHANT SEBASTIEN', poule: 'PFA', round: 'Journée 01',
      codent: 'LIIDF', scoresheetUrl: undefined,
    },
  );
  // A five-set win for the away side.
  const m = g.rounds[0].matches.find((x) => x.code === 'PFAA002');
  assert.equal(m?.winner, 'away');

  const j7 = g.rounds.find((r) => r.name === 'Journée 07');
  const up = j7?.matches.find((x) => x.code === 'PFAA031');
  if (!up) throw new Error('missing PFAA031');
  assert.equal(up.played, false);
  assert.equal(up.date, '2026-12-06');
  assert.equal(up.time, '13:00');
  assert.equal(up.venue, 'GYMNASE MONTAIGNE');
  assert.equal(up.referees, 'ANDRIANARISOA JAONA');
  assert.equal(up.codent, 'LIIDF');
  assert.equal(g.rounds[currentRoundIndex(g, NOW)].name, 'Journée 07');
});

test('team view helpers', () => {
  const page = parsePoulePage(fixture('poule-liidf-pfa.html'), '2026/2027');
  const team = 'VINCENNES VOLLEY CLUB 2';
  const g = findGroup(page, team);
  assert.equal(standingOf(g, team)?.rank, 1);
  const ms = teamMatches(page, team);
  assert.equal(ms.length, 18);
  const next = upcoming(ms, NOW)[0];
  assert.equal(next.code, 'PFAA032');
  assert.equal(next.away, team);
  const last = results(ms)[0];
  assert.equal(last.code, 'PFAA029');
  assert.equal(outcomeFor(last, team), 'win');
  assert.equal(scoreFor(last, team), '3-2');
  const loss = results(ms).find((m) => m.code === 'PFAA005');
  assert.equal(loss && outcomeFor(loss, team), 'loss');
  assert.equal(loss && scoreFor(loss, team), '2-3');
  assert.deepEqual(awaitingResult(ms, NOW), []);
});

test('tour page: several groups each with standings and matches', () => {
  const page = parsePoulePage(fixture('tour-liidf-ebf-01.html'), '2026/2027');
  assert.equal(page.title, 'CHAMPIONNAT REGIONAL : M13 FEMININ 4X4 - Tour 01');
  assert.ok(page.groups.length >= 3);
  const [or, argent] = page.groups;
  assert.equal(or.name, 'CHAMP. REG. M13F : LIGUE OR');
  assert.equal(or.poule, 'EAF');
  assert.equal(or.standings[0].team, 'C S M CLAMART 1');
  assert.equal(or.standings[0].setRatio, 'MAX');
  assert.equal(or.rounds[0].matches.length, 6);
  assert.equal(argent.name, 'CHAMP. REG. M13F: LIGUE ARGENT- POULE 1');
  const draw = argent.rounds[0].matches[0];
  assert.equal(draw.scoreHome, 1);
  assert.equal(draw.scoreAway, 1);
  assert.equal(draw.winner, null);
  assert.equal(outcomeFor(draw, draw.home), 'draw');
});

test('professional league poule (AALNV)', () => {
  const page = parsePoulePage(fixture('poule-aalnv-d1m.html'), '2026/2027');
  const g = page.groups[0];
  assert.equal(g.standings[0].team, 'AS CANNES Volley-Ball');
  // Whole season (calend=COMPLET): 14 teams, 26 rounds of 7 matches.
  assert.equal(g.rounds.length, 26);
  assert.equal(g.rounds.reduce((n, r) => n + r.matches.length, 0), 182);
  assert.ok(g.rounds.every((r) => r.matches.every((m) => m.poule === 'D1M')));
});

test('weekly national planning with results', () => {
  const p = parsePlanning(fixture('planning-abccs.html'));
  assert.equal(p.from, '2026-11-27');
  assert.equal(p.to, '2026-12-03');
  assert.equal(p.weekRef, '1795993200');
  const lnv = p.sections[0];
  assert.equal(lnv.title, 'SAFORELLE VOLSTAR - 1ERE DIVISION FEMININE');
  assert.match(lnv.externalUrl ?? '', /lnv\.fr/);
  assert.equal(lnv.ref?.codent, 'AALNV');
  assert.equal(lnv.ref?.poule, 'D1F');
  const m = lnv.matches[0];
  assert.equal(m.code, 'D1F055');
  assert.equal(m.date, '2026-11-28');
  assert.equal(m.scoreHome, 1);
  assert.equal(m.scoreAway, 3);
  assert.equal(m.winner, 'away');
  assert.deepEqual(m.sets, ['14:25', '17:25', '28:26', '14:25']);
  assert.equal(m.referees, 'BLANC EMMANUEL / SAWREI LAURENT');
  assert.match(m.scoresheetUrl ?? '', /^https:\/\/www\.lnv\.fr\/pdf\//);
  const n2 = p.sections.find((s) => s.title === 'NATIONALE 2 FEMININE - POULE A');
  assert.equal(n2?.ref?.codent, 'ABCCS');
  assert.equal(n2?.ref?.poule, '2FA');
  assert.equal(n2?.matches[0].scoresheetUrl?.startsWith('https://www.ffvbbeach.org/ffvbapp/resu/ffvolley_fdme.php?'), true);
});

test('weekly planning with upcoming matches', () => {
  const p = parsePlanning(fixture('planning-abccs-next.html'));
  const m = p.sections[0].matches[0];
  assert.equal(m.code, 'D1F061');
  assert.equal(m.played, false);
  assert.equal(m.date, '2026-12-05');
  assert.equal(m.time, '19:30');
  assert.equal(m.venue, 'PALAIS DES SPORTS MEDITERRANEE');
  assert.equal(m.referees, 'HO FELIX / BOUACHERIA SEBASTIEN');
  assert.equal(m.codent, 'AALNV');
});

test('club weekly planning', () => {
  const p = parsePlanning(fixture('club-0946784.html'));
  assert.equal(p.title, 'VINCENNES VOLLEY CLUB');
  assert.equal(p.from, '2026-11-27');
  const s = p.sections[0];
  assert.equal(s.title, 'NATIONALE 2 FEMININE - POULE D');
  assert.equal(s.level, 'NAT');
  assert.deepEqual(s.ref, { saison: '2026/2027', codent: 'ABCCS', poule: '2FD' });
  assert.equal(s.matches[0].totalPoints, '82-98');
  assert.equal(s.matches[0].referees, 'RIBOULET SEBASTIEN / BABOU LOUNES');
  const m15 = p.sections.find((x) => x.title.startsWith('CHAMPIONNAT REGIONAL : M15 FÉMININ 6X6 - LIGUE OR'));
  assert.equal(m15?.ref?.codent, 'LIIDF');
  assert.equal(m15?.ref?.division, 'EMF');
  assert.equal(m15?.ref?.poule, 'EFA');
  const next = parsePlanning(fixture('club-0946784-next.html'));
  const up = next.sections[0].matches[0];
  assert.equal(up.played, false);
  assert.equal(up.venue, 'SALLE NOEL JOSEPHE');
  assert.equal(up.referees, 'BABOU LOUNES / LUCE STEPHANE');
  const cup = next.sections.find((x) => x.title.startsWith('COUPE DE FRANCE M15'));
  assert.equal(cup?.level, 'JEU');
  assert.equal(cup?.matches[0].codent, 'ACJEUNES');
});

test('urls', () => {
  assert.equal(
    pouleUrl({ saison: '2026/2027', codent: 'LIIDF', poule: 'PFA' }),
    'https://www.ffvbbeach.org/ffvbapp/resu/vbspo_calendrier.php?saison=2026/2027&codent=LIIDF&poule=PFA&calend=COMPLET',
  );
  assert.equal(
    pouleUrl({ saison: '2026/2027', codent: 'LIIDF', poule: '', division: 'EBF', tour: '01' }),
    'https://www.ffvbbeach.org/ffvbapp/resu/vbspo_calendrier.php?saison=2026/2027&codent=LIIDF&division=EBF&tour=01&calend=COMPLET',
  );
  assert.match(weekUrl('ABCCS', '2026/2027', '1795993200', 'SUI'), /aff_semaine=SUI&aff_tri=MATCH&sel_entites=ABCCS&date_jour=1795993200$/);
  assert.match(clubUrl('0946784'), /planning_club\.php\?aff_semaine=&cnclub=0946784&saison=$/);
  assert.equal(absoluteUrl('../resu/ffvolley_fdme.php?x=1'), 'https://www.ffvbbeach.org/ffvbapp/resu/ffvolley_fdme.php?x=1');
});

test('readable titles', () => {
  assert.equal(
    niceTitle('CHAMPIONNAT PRE-NATIONAL SENIOR FEMININ : POULE A'),
    'Championnat pré-national senior féminin : Poule A',
  );
  assert.equal(niceTitle('CHAMPIONNAT REGIONAL : M13 FEMININ 4X4'), 'Championnat régional : M13 féminin 4x4');
  assert.equal(niceTitle('SAFORELLE VOLSTAR - 1ERE DIVISION FEMININE'), 'Saforelle Volstar - 1re division féminine');
  assert.equal(niceTitle('#VolleySourd - CHAMPIONNAT DE FRANCE FEMININ'), '#VolleySourd - Championnat de France féminin');
  assert.equal(niceTitle('Tour 01'), 'Tour 01');
});

test('current season', () => {
  assert.equal(parseSeason(fixture('club-0946784.html')), '2026/2027');
  assert.equal(parseSeason(fixture('poule-liidf-pfa.html')), '2026/2027');
  assert.equal(parseSeason('<p>rien</p>'), null);
  assert.equal(seasonFor(new Date(2026, 6, 31)), '2025/2026');
  assert.equal(seasonFor(new Date(2026, 7, 1)), '2026/2027');
});

test('dates: placeholders and year typos from the site', () => {
  const ctx = { saison: '2026/2027' };
  assert.equal(parseDate('04/10/26', ctx), '2026-10-04');
  assert.equal(parseDate('07/03/26', ctx), '2027-03-07');
  assert.equal(parseDate('17/01/26', ctx), '2027-01-17');
  assert.equal(parseDate('01/01/00', ctx), '');
  assert.equal(parseDate('12/02/07', ctx), '');
  assert.equal(parseDate('28/11', { from: '2026-11-27', to: '2026-12-03' }), '2026-11-28');
  assert.equal(parseDate('02/01', { from: '2026-12-29', to: '2027-01-04' }), '2027-01-02');
});

test('byes are not upcoming matches', () => {
  const bye = { code: '44C016', date: '2026-12-12', time: '19:30', home: 'SAINTES', away: 'xxxxx', played: false, sets: [] };
  assert.equal(isBye(bye), true);
  assert.deepEqual(upcoming([bye], new Date(2026, 10, 30)), []);
});
