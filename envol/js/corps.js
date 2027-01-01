/* Le mannequin : un squelette en 3D, des volumes simples, un dessin SVG.
   Repère en mètres : x vers l'avant du corps, y vers le haut, z vers sa droite (côté caméra).
   Angles en degrés. Une direction se note [az, el] : az 0 = devant, 90 = sur le côté ; el -90 = vers le bas, 90 = vers le haut, 180 = derrière.

   Une pose :
   b  [x, y] bassin            l  inclinaison du buste (0 droit, + vers l'avant, -90 allongé sur le dos)
   c  enroulement du haut du dos   n  tête        s  [avant, haut] épaules
   a  bras (ad / ag pour un seul côté) : { h: main, e: vers où part le coude }, { ht: main par rapport aux épaules, e } ou { u: bras, f: avant-bras } en directions
   j  jambes (jd / jg) : { f: cheville, k: vers où part le genou, p: angle du pied }, { o: avant du pied posé, p } ou { u: cuisse, f: tibia, p } */

const RAD = Math.PI / 180;
const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const moins = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const fois = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const sca = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norme = a => Math.hypot(...a);
const unit = a => { const n = norme(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const perp = (v, axe) => plus(v, axe, -sca(v, axe));
export const mix = (a, b, u) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * u);
export const dir = ([az, el]) => [Math.cos(el * RAD) * Math.cos(az * RAD), Math.sin(el * RAD), Math.cos(el * RAD) * Math.sin(az * RAD)];

export const LONG = { bras: 0.29, avant: 0.3, cuisse: 0.44, tibia: 0.42, bas: 0.2, haut: 0.28 };
const EPAULE = 0.185, HANCHE = 0.095;

// Deux segments de longueur fixe entre une racine et une cible ; le pli part vers « pole ».
function plier(R, T, l1, l2, pole) {
  const v = moins(T, R), dv = norme(v), d = Math.min(l1 + l2 - 0.002, Math.max(Math.abs(l1 - l2) + 0.02, dv)), ax = unit(v);
  let p = perp(pole, ax); p = norme(p) < 1e-3 ? perp([0.01, -1, 0.02], ax) : p; p = unit(p);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return { m: plus(plus(R, ax, a), p, h), e: plus(R, ax, d), pole: p, manque: Math.max(0, dv - (l1 + l2)) };
}

export function squelette(P) {
  const tr = a => [Math.sin(a * RAD), Math.cos(a * RAD), 0], av = a => [Math.cos(a * RAD), -Math.sin(a * RAD), 0];
  const l = P.l || 0, l2 = l + (P.c || 0), ln = l2 + (P.n || 0), [sf, su] = P.s || [0, 0];
  const H = [P.b[0], P.b[1], 0], W = plus(H, tr(l), LONG.bas), C = plus(W, tr(l2), LONG.haut);
  const J = { H, W, C, t1: tr(l), f1: av(l), t2: tr(l2), f2: av(l2), tn: tr(ln), fn: av(ln), N: plus(C, tr((l2 + ln) / 2), 0.07), T: plus(C, tr(ln), 0.215), manque: 0 };
  for (const [k, z] of [['d', 1], ['g', -1]]) {
    const m = v => [v[0], v[1], v[2] * z], A = P['a' + k] || P.a, G = P['j' + k] || P.j;
    const S = plus(plus(plus(C, J.t2, su - 0.015), J.f2, sf), [0, 0, EPAULE * z]);
    let E, M, fl;
    if (A.u) { E = plus(S, m(dir(A.u)), LONG.bras); M = plus(E, m(dir(A.f)), LONG.avant); fl = unit(perp(moins(M, E), unit(moins(E, S)))); }
    else {
      const T = A.ht ? plus(plus(plus(C, J.f2, A.ht[0]), J.t2, A.ht[1]), [0, 0, A.ht[2] * z]) : m(A.h);
      const r = plier(S, T, LONG.bras, LONG.avant, m(A.e || [-0.3, -1, 0.3])); E = r.m; M = r.e; fl = fois(r.pole, -1); J.manque = Math.max(J.manque, r.manque);
    }
    const h = plus(H, [0, 0, HANCHE * z]);
    let K, c, dv, p = G.p ?? 0;
    if (G.u) { const sh = m(dir(G.f)); K = plus(h, m(dir(G.u)), LONG.cuisse); c = plus(K, sh, LONG.tibia); dv = fois(unit(perp(sh, unit(moins(K, h)))), -1); p = G.f[1] + 90 + (G.p ?? -12); }
    else {
      const cible = G.o ? cheville(G) : G.f;
      const r = plier(h, m(cible), LONG.cuisse, LONG.tibia, m(G.k || [1, 0.15, 0.2])); K = r.m; c = r.e; dv = r.pole; J.manque = Math.max(J.manque, r.manque);
    }
    const pd = m(dir([G.o || G.f.length === 3 ? 8 : 0, p])), pn = dir([0, p + 90]);
    J[k] = { S, E, M, fl, h, K, c, dv, pd, pn, talon: plus(plus(c, pd, -0.045), pn, -0.045), orteil: plus(plus(c, pd, 0.13), pn, -0.055) };
  }
  J.mains = mix(J.d.M, J.g.M, 0.5); J.pieds = mix(J.d.c, J.g.c, 0.5);
  return J;
}

// La cheville quand c'est l'avant du pied qui est posé.
const cheville = G => { const p = G.p ?? 0; return plus(plus(G.o, dir([0, p]), -0.12), dir([0, p + 90]), 0.055); };
// Deux poses écrites différemment (un côté ou les deux, pied à plat ou sur la pointe) sont d'abord ramenées à la même écriture.
function accorder(A, B) {
  const r = [{ ...A }, { ...B }];
  for (const k of ['a', 'j']) if (r.some(x => x[k + 'd']) && r.some(x => x[k])) for (const x of r) if (x[k]) { x[k + 'd'] = x[k + 'd'] || x[k]; x[k + 'g'] = x[k + 'g'] || x[k]; delete x[k]; }
  if (!r[0].o !== !r[1].o) for (const x of r) if (x.o) { x.f = cheville(x); delete x.o; }
  return r;
}
// Entre deux poses : tout nombre glisse, les directions tournent, donc les longueurs restent justes.
export function entre(A, B, u) {
  if (typeof A === 'number') return A + ((B ?? A) - A) * u;
  if (Array.isArray(A)) return A.map((x, i) => entre(x, B?.[i], u));
  [A, B] = accorder(A, B);
  const o = {};
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) o[k] = k in A && k in B ? entre(A[k], B[k], u) : k in A ? (typeof A[k] === 'number' ? A[k] * (1 - u) : k === 's' ? entre(A[k], [0, 0], u) : A[k]) : typeof B[k] === 'number' ? B[k] * u : k === 's' ? entre([0, 0], B[k], u) : B[k];
  return o;
}

/* ---------- Volumes ---------- */
// cap : boudin entre deux sphères. enve : enveloppe de plusieurs sphères. cyl : cylindre. boite : pavé tourné autour de z. fil : trait.
export const cap = (a, b, ra, rb, k, o) => ({ t: 'enve', s: [[a, ra], [b, rb]], k, ...o });
export const boite = (c, s, r, k = 'e1', o) => ({ t: 'boite', c, s, r: r || 0, k, ...o });
export const cyl = (a, b, r, k = 'e1', o) => ({ t: 'cyl', a, b, r, k, ...o });
export const fil = (pts, k = 'cable', o) => ({ t: 'fil', pts, k, ...o });

function corps(J, mus, sec, u) {
  const o = [], on = m => mus.includes(m) ? 'm1' : sec.includes(m) ? 'm2' : '', gonfle = m => mus.includes(m) ? 1 + 0.16 * u : 1;
  const mu = (m, a, b, ra, rb, base) => { const g = gonfle(m); o.push(cap(a, b, ra * g, rb * g, on(m) || base)); };
  const { H, W, C, t1, f1, t2, f2 } = J, pt = (O, t, f, dt, df, z) => plus(plus(plus(O, t, dt), f, df), [0, 0, z]);
  o.push({ t: 'enve', k: 'b1', s: [1, -1].flatMap(z => [[pt(C, t2, f2, -0.05, 0, 0.1 * z), 0.085], [pt(C, t2, f2, -0.13, 0.015, 0.085 * z), 0.098], [pt(W, t2, f2, 0.01, 0, 0.05 * z), 0.082]]) });
  o.push({ t: 'enve', k: 'b1', s: [1, -1].flatMap(z => [[pt(W, t1, f1, 0.01, 0, 0.048 * z), 0.08], [pt(H, t1, f1, 0.02, 0, 0.07 * z), 0.095]]) });
  o.push(cap(plus(C, t2, -0.02), plus(J.N, J.tn, 0.05), 0.052, 0.046, 'b2'));
  o.push({ t: 'enve', k: 'b1', s: [[plus(J.T, J.tn, 0.042), 0.088], [plus(plus(J.T, J.tn, -0.036), J.fn, 0.022), 0.066]] });
  for (const z of [1, -1]) {
    const q = 'b1';
    mu('abs', pt(W, t2, f2, 0.1, 0.06, 0.028 * z), pt(H, t1, f1, 0.08, 0.062, 0.026 * z), 0.036, 0.034, q);
    mu('chest', pt(C, t2, f2, -0.085, 0.07, 0.052 * z), pt(C, t2, f2, -0.06, 0.055, 0.118 * z), 0.056, 0.046, q);
    mu('lats', pt(C, t2, f2, -0.09, -0.045, 0.115 * z), pt(W, t2, f2, 0.02, -0.045, 0.05 * z), 0.066, 0.038, q);
    mu('traps', pt(C, t2, f2, 0.055, -0.035, 0.03 * z), pt(C, t2, f2, -0.01, -0.05, 0.115 * z), 0.032, 0.034, q);
    mu('traps', pt(C, t2, f2, -0.02, -0.078, 0.03 * z), pt(C, t2, f2, -0.15, -0.08, 0.022 * z), 0.034, 0.022, q);
    mu('lowerback', pt(W, t1, f1, 0.06, -0.062, 0.028 * z), pt(H, t1, f1, 0.07, -0.066, 0.028 * z), 0.028, 0.028, q);
    if (on('cuff')) mu('cuff', pt(C, t2, f2, -0.05, -0.085, 0.08 * z), pt(C, t2, f2, -0.03, -0.07, 0.145 * z), 0.036, 0.03, q);
  }
  for (const [k, z] of [['d', 1], ['g', -1]]) {
    const { S, E, M, fl, h, K, c, dv, talon, orteil, pn } = J[k], sur = (a, b, x, n, d, l = 0) => plus(plus(mix(a, b, x), n, d), [0, 0, z], l); // l : un peu vers l'extérieur
    const ua = unit(moins(M, E));
    // Bras
    mu('delts', S, plus(mix(S, E, 0.24), fl, 0.004), 0.066, 0.052, 'b1');
    mu('rear', plus(plus(S, f2, -0.036), [0, 0, -0.012 * z]), plus(mix(S, E, 0.16), f2, -0.026), 0.048, 0.04, 'b1');
    o.push(cap(mix(S, E, 0.1), E, 0.046, 0.037, 'b2'));
    mu('biceps', sur(S, E, 0.3, fl, 0.02), sur(S, E, 0.82, fl, 0.014), 0.036, 0.03, 'b1');
    mu('triceps', sur(S, E, 0.26, fl, -0.022, 0.014), sur(S, E, 0.8, fl, -0.012, 0.01), 0.039, 0.03, 'b1');
    o.push(cap(E, plus(E, ua, 0.245), 0.036, 0.025, 'b2'));
    mu('forearms', plus(E, ua, 0.03), plus(E, ua, 0.15), 0.041, 0.032, 'b1');
    o.push(cap(plus(E, ua, 0.265), plus(E, ua, 0.315), 0.034, 0.032, 'b1'));
    // Jambes
    mu('glutes', plus(plus(h, f1, -0.045), t1, 0.0), plus(plus(mix(h, K, 0.12), dv, -0.03), f1, -0.02), 0.088, 0.07, 'b1');
    o.push(cap(h, K, 0.076, 0.05, 'b2'));
    mu('quads', sur(h, K, 0.16, dv, 0.024, 0.006), sur(h, K, 0.88, dv, 0.014, 0.004), 0.064, 0.046, 'b1');
    mu('hamstrings', sur(h, K, 0.24, dv, -0.034, 0.014), sur(h, K, 0.88, dv, -0.02, 0.01), 0.054, 0.038, 'b1');
    o.push(cap(K, c, 0.047, 0.032, 'b2'));
    mu('calves', sur(K, c, 0.14, dv, -0.024, 0.01), sur(K, c, 0.52, dv, -0.016, 0.006), 0.045, 0.034, 'b1');
    o.push({ t: 'enve', k: 'b1', s: [[c, 0.036], [plus(talon, pn, 0.008), 0.034], [plus(orteil, pn, 0), 0.026]] });
  }
  return o;
}

/* ---------- Dessin ---------- */
export function camera(yaw, pitch = 11) {
  const y = yaw * RAD, p = pitch * RAD;
  return { r: [Math.cos(y), 0, -Math.sin(y)], u: [-Math.sin(y) * Math.sin(p), Math.cos(p), -Math.cos(y) * Math.sin(p)], n: [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)] };
}
const f1 = x => Math.round(x * 10) / 10;
const proj = (V, p) => [sca(p, V.r) * 100, -sca(p, V.u) * 100];
function enveloppe(pts) { // plus petit contour convexe
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), demi = l => { const h = []; for (const q of l) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  return [...demi(p), ...demi(p.reverse())];
}
const TOUR = Array.from({ length: 20 }, (_, i) => [Math.cos(i * 18 * RAD), Math.sin(i * 18 * RAD)]);
const poly = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z';
const disque = (V, c, n, r) => { const a = unit(perp(Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], n)), b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]; return TOUR.map(([x, y]) => proj(V, plus(plus(c, a, x * r), b, y * r))); };

const axes = b => { const c = Math.cos(b.r * RAD), s = Math.sin(b.r * RAD); return [[c, s, 0], [-s, c, 0], [0, 0, 1]]; };
function tracer(V, v) {
  if (v.t === 'enve') {
    const cs = v.s.map(([p, r]) => [proj(V, p), r * 100]);
    let d;
    if (cs.length === 2) { // deux cercles : tangentes et arcs exacts
      const [[a, ra], [b, rb]] = cs, dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy);
      if (D <= Math.abs(ra - rb) + 0.05) { const [c, r] = ra > rb ? cs[0] : cs[1]; d = `M${f1(c[0] - r)} ${f1(c[1])}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0Z`; }
      else { const g = Math.atan2(dy, dx), w = Math.acos((ra - rb) / D), q = (c, r, t) => `${f1(c[0] + r * Math.cos(t))} ${f1(c[1] + r * Math.sin(t))}`; d = `M${q(a, ra, g + w)}A${f1(ra)} ${f1(ra)} 0 ${w < Math.PI / 2 ? 1 : 0} 1 ${q(a, ra, g - w)}L${q(b, rb, g - w)}A${f1(rb)} ${f1(rb)} 0 ${w > Math.PI / 2 ? 1 : 0} 1 ${q(b, rb, g + w)}Z`; }
    } else d = poly(enveloppe(cs.flatMap(([c, r]) => TOUR.map(([x, y]) => [c[0] + x * r, c[1] + y * r]))));
    return { svg: `<path class="${v.k}" d="${d}"/>`, pts: cs.flatMap(([c, r]) => [[c[0] - r, c[1] - r], [c[0] + r, c[1] + r]]) };
  }
  if (v.t === 'fil') { const p = v.pts.map(q => proj(V, q)); return { svg: `<path class="${v.k}" d="M${p.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L')}"/>`, pts: p }; }
  if (v.t === 'cyl') {
    const n = unit(moins(v.b, v.a)), A = disque(V, v.a, n, v.r), B = disque(V, v.b, n, v.r), face = sca(n, V.n) > 0 ? B : A;
    return { svg: `<path class="${v.k}" d="${poly(enveloppe([...A, ...B]))}"/><path class="${v.k} f" d="${poly(face)}"/>`, pts: [...A, ...B] };
  }
  const X = axes(v), h = fois(v.s, 0.5), coin = (i, j, k) => plus(plus(plus(v.c, X[0], i * h[0]), X[1], j * h[1]), X[2], k * h[2]); let svg = '', pts = [];
  for (let a = 0; a < 3; a++) {
    const s = sca(X[a], V.n) > 0 ? 1 : -1, [b, c] = [(a + 1) % 3, (a + 2) % 3];
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([m, n]) => { const i = [0, 0, 0]; i[a] = s; i[b] = m; i[c] = n; return proj(V, coin(...i)); });
    svg += `<path class="${v.k} ${a === 1 && s > 0 ? 'f' : a === 0 ? 'g' : ''}" d="${poly(q)}"/>`; pts.push(...q);
  }
  return { svg, pts };
}
const milieu = v => v.t === 'enve' ? fois(v.s.reduce((a, [p]) => plus(a, p), [0, 0, 0]), 1 / v.s.length) : v.t === 'cyl' ? mix(v.a, v.b, 0.5) : v.t === 'fil' ? mix(v.pts[0], v.pts[v.pts.length - 1], 0.5) : v.c;
// Un point est-il devant un pavé, vu de la caméra ? On regarde de quel côté de ses faces il se trouve.
function devant(b, p, V) {
  const X = axes(b), d = moins(p, b.c); let m = -1e9, r = true;
  for (let a = 0; a < 3; a++) { const x = sca(d, X[a]), e = Math.abs(x) - b.s[a] / 2; if (e > m) { m = e; r = (x > 0) === (sca(X[a], V.n) > 0); } }
  return r;
}
function ordonner(vols, V) {
  const pro = v => sca(milieu(v), V.n) + (v.z || 0), simples = vols.filter(v => v.t !== 'boite').sort((a, b) => pro(a) - pro(b)), L = simples;
  for (const b of vols.filter(v => v.t === 'boite').sort((a, c) => pro(a) - pro(c))) {
    const f = L.map(v => v.t === 'boite' ? pro(v) > pro(b) : devant(b, milieu(v), V));
    let faux = f.filter(x => x).length, best = 0, min = f.filter(x => !x).length; // coupe = nombre de volumes dessinés avant le pavé
    let avant = 0; for (let i = 0; i <= L.length; i++) { const err = avant + (f.length - faux - (i - avant)); if (err < min) { min = err; best = i; } if (i < L.length && f[i]) avant++; }
    L.splice(best, 0, b);
  }
  return L;
}

// Une image complète : { svg, cadre: [x0, y0, x1, y1] }
export function image(G, pose, yaw, { mus = [], sec = [], u = 0, q = 0, pitch } = {}) {
  const V = camera(yaw, pitch ?? G.haut ?? 11), J = squelette(pose), objets = (G.eq ? G.eq(J, u, q) : []).flat();
  const c = [1e9, 1e9, -1e9, -1e9]; let svg = '';
  const voir = (r, v) => { svg += r.svg; if (!v.hors) for (const [x, y] of r.pts) { c[0] = Math.min(c[0], x); c[1] = Math.min(c[1], y); c[2] = Math.max(c[2], x); c[3] = Math.max(c[3], y); } };
  const sol = disque(V, [G.sol ?? pose.b[0] * 0.5, 0, 0], [0, 1, 0], 0.55);
  svg += `<path class="sol" d="${poly(sol)}"/>`;
  const plan = objets.filter(v => v.fond), reste = objets.filter(v => !v.fond);
  for (const v of plan) voir(tracer(V, v), v);
  for (const v of ordonner([...corps(J, mus, sec, u), ...reste], V)) voir(tracer(V, v), v);
  return { svg, cadre: c, J };
}
