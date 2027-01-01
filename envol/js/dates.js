// Dates en heure locale, sous forme de clés « AAAA-MM-JJ ».
import { JOURS, MOIS } from './data.js';

const p2 = n => String(n).padStart(2, '0');
export const key = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const toDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const add = (k, n) => { const [y, m, d] = k.split('-').map(Number); return key(new Date(y, m - 1, d + n)); };
export const diff = (a, b) => Math.round((toDate(b) - toDate(a)) / 86400000);
export const dow = k => (toDate(k).getDay() + 6) % 7;          // 0 = lundi
export const monday = k => add(k, -dow(k));
export const long = k => `${JOURS[dow(k)]} ${toDate(k).getDate()} ${MOIS[toDate(k).getMonth()]}`;
export const med = k => `${toDate(k).getDate()} ${MOIS[toDate(k).getMonth()]}`;
export const short = k => `${toDate(k).getDate()} ${MOIS[toDate(k).getMonth()].slice(0, 4).replace('juil', 'juil.').replace('janv', 'janv.').replace('sept', 'sept.').replace('octo', 'oct.').replace('nove', 'nov.').replace('déce', 'déc.').replace('févr', 'févr.').replace('avri', 'avril')}`;
