/* Génère le PDF des fiches « Découverte des médicaments et produits de santé ».
   Usage : node fiches_pdf.js <sortie.pdf> [dossier node_modules contenant @fontsource]
   Le contenu vient des mêmes fichiers que le planning (cours.js, pharma.js, w6.js…). */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const OUT = path.resolve(process.argv[2] || "fiches-medicaments.pdf");
const FONTS = process.argv[3] ? path.resolve(process.argv[3]) : null;
const SRC = ["data.js", "mineure.js", "extra.js", "pharma.js", "cours.js", "si.js", "keypoints.js", "w6.js"];
const data = new Function(SRC.map(f => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n") + ";return { CHAPTERS, COURS };")();
const CH = {}; data.CHAPTERS.forEach(c => { CH[c.id] = c; });

const PARTS = [
  { t: "Cadre du médicament et des produits de santé", ids: ["p_regl", "p_dm", "p_perf", "p_hosp"] },
  { t: "Sources du médicament", ids: ["p_nat1", "p_nat2"] },
  { t: "Fabrication du médicament", ids: ["p_ingr", "p_form", "p_ops"] },
  { t: "Voies d'administration", ids: ["p_parent", "p_enter"] }
];
const ORDER = PARTS.flatMap(p => p.ids);
ORDER.forEach(id => { if (!CH[id] || !data.COURS[id]) throw new Error("Cours manquant : " + id); });
const PALETTE = ["#1f63c9", "#0d8576", "#b8650b", "#7447c9", "#c0336a", "#3b7f22"];
const kv = i => PALETTE[i % PALETTE.length];

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rich = t => esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+?)\*/g, "<em>$1</em>");
function splitTitle(t) { const m = t.match(/^(.*?)\s*\(([^)]+)\)$/); const r = m ? [m[1], m[2]] : [t, ""]; r[0] = r[0].replace(/ (\d+)$/, "\u00a0$1"); return r; }

function block(b, si) {
  const [k, a, c] = b;
  if (k === "p") return "<p>" + rich(a) + "</p>";
  if (k === "ul") return '<ul class="ul">' + a.map(x => "<li>" + rich(x) + "</li>").join("") + "</ul>";
  if (k === "tab") return '<table class="tab"><thead><tr>' + a.map(h => "<th>" + rich(h) + "</th>").join("") + "</tr></thead><tbody>" + c.map(r => "<tr>" + r.map(x => "<td>" + rich(x) + "</td>").join("") + "</tr>").join("") + "</tbody></table>";
  if (k === "key") return '<div class="key">' + rich(a) + "</div>";
  if (k === "warn") return '<div class="warn">' + rich(a) + "</div>";
  if (k === "defs" || k === "grid") return '<div class="' + k + '">' + a.map(x => "<div><b>" + rich(x[0]) + "</b><span>" + rich(x[1]) + "</span></div>").join("") + "</div>";
  if (k === "stats") return '<div class="stats">' + a.map((x, j) => '<div style="--k:' + kv(si + j) + '"><b>' + esc(x[0]) + "</b><span>" + rich(x[1]) + "</span></div>").join("") + "</div>";
  if (k === "steps") return '<ol class="steps">' + a.map(x => "<li>" + rich(x) + "</li>").join("") + "</ol>";
  if (k === "formula") return '<div class="formula"><code>' + esc(a) + "</code>" + (c ? "<span>" + rich(c) + "</span>" : "") + "</div>";
  if (k === "cmp") return '<div class="cmp">' + a.map((x, j) => '<div style="--k:' + kv(si + j) + '"><h4>' + rich(x[0]) + "</h4><ul>" + x[1].map(y => "<li>" + rich(y) + "</li>").join("") + "</ul></div>").join("") + "</div>";
  throw new Error("Bloc inconnu : " + k);
}

function course(id, n) {
  const c = CH[id], co = data.COURS[id], [title, prof] = splitTitle(c.title);
  const part = PARTS.find(p => p.ids.includes(id)).t;
  let h = '<section class="course" id="c-' + id + '"><header class="c-head"><div class="c-kicker"><span class="c-num">Cours ' + n + "</span>" + esc(part) + "</div><h1>" + esc(title) + "</h1>" +
    (prof ? '<div class="c-prof">' + esc(prof) + "</div>" : "") + (co.hook ? '<p class="hook">' + rich(co.hook) + "</p>" : "") +
    '<ol class="c-toc">' + co.sections.map(s => "<li>" + esc(s.t) + "</li>").join("") + "</ol></header>";
  co.sections.forEach((s, i) => {
    h += '<div class="sec" style="--k:' + kv(i) + '"><h2><span class="n">' + (i + 1) + "</span>" + esc(s.t) + "</h2>" + s.b.map(b => block(b, i)).join("") + "</div>";
  });
  if (co.retenir && co.retenir.length) h += '<div class="end"><h2>L\'essentiel du cours</h2><ul>' + co.retenir.map(x => "<li>" + rich(x) + "</li>").join("") + "</ul></div>";
  return h + "</section>";
}

function qa(id, n) {
  const c = CH[id], [title] = splitTitle(c.title);
  const items = c.cards.map(k => {
    if (Array.isArray(k)) return '<li><p class="q">' + rich(k[0]) + '</p><p class="a"><b>Réponse :</b> ' + rich(k[1]) + "</p></li>";
    if (k.t === "vf") return '<li><p class="q"><span class="vf">Vrai ou faux ?</span> ' + rich(k.q) + '</p><p class="a"><b>' + (k.v ? "Vrai" : "Faux") + ".</b> " + (k.e ? rich(k.e) : "") + "</p></li>";
    if (k.t === "qcm") return '<li><p class="q">' + rich(k.q) + '</p><ol class="opts">' + k.o.map(o => "<li>" + rich(o) + "</li>").join("") + '</ol><p class="a"><b>Réponse : ' + "ABCDEFG"[k.a] + "</b> (" + rich(k.o[k.a]) + "). " + (k.e ? rich(k.e) : "") + "</p></li>";
    throw new Error("Carte inconnue dans " + id);
  });
  return '<div class="qa-course" id="q-' + id + '"><h2><span class="c-num">Cours ' + n + "</span>" + esc(title) + '</h2><ol class="qa">' + items.join("") + "</ol></div>";
}

const nQ = ORDER.reduce((s, id) => s + CH[id].cards.length, 0);
let toc = "", num = 0;
PARTS.forEach((p, pi) => {
  toc += '<div class="toc-part"><h3><span>Partie ' + (pi + 1) + "</span>" + esc(p.t) + "</h3><ol>";
  p.ids.forEach(id => { num++; const [t, prof] = splitTitle(CH[id].title); toc += '<li><a href="#c-' + id + '"><span class="tn">' + num + "</span><span>" + esc(t) + (prof ? "<small>" + esc(prof) + "</small>" : "") + "</span></a></li>"; });
  toc += "</ol></div>";
});
toc += '<div class="toc-part"><h3><span>Annexe</span>Entraînement</h3><ol><li><a href="#qa"><span class="tn">?</span><span>' + nQ + " questions corrigées, cours par cours</span></a></li></ol></div>";

const ff = (fam, file, w, st) => FONTS ? '@font-face{font-family:"' + fam + '";font-style:' + (st || "normal") + ";font-weight:" + w + ';src:url("file://' + path.join(FONTS, "@fontsource", file) + '") format("woff2");}' : "";
const fontCss = [
  ff("Source Sans 3", "source-sans-3/files/source-sans-3-latin-400-normal.woff2", 400), ff("Source Sans 3", "source-sans-3/files/source-sans-3-latin-400-italic.woff2", 400, "italic"),
  ff("Source Sans 3", "source-sans-3/files/source-sans-3-latin-600-normal.woff2", 600), ff("Source Sans 3", "source-sans-3/files/source-sans-3-latin-700-normal.woff2", 700),
  ff("Source Sans 3", "source-sans-3/files/source-sans-3-latin-700-italic.woff2", 700, "italic"),
  ff("Barlow Condensed", "barlow-condensed/files/barlow-condensed-latin-600-normal.woff2", 600), ff("Barlow Condensed", "barlow-condensed/files/barlow-condensed-latin-700-normal.woff2", 700),
  ff("JetBrains Mono", "jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2", 500)
].join("\n");

const css = `${fontCss}
@page { size: A4; margin: 15mm 14mm 17mm; }
:root { --ink: #14212b; --muted: #586874; --line: #d3dce3; --pha: #0a7ca3; --warn: #b5520e; --good: #1d7a45;
  --fd: "Barlow Condensed", "Arial Narrow", sans-serif; --fb: "Source Sans 3", "Inter", "DejaVu Sans", sans-serif; --fm: "JetBrains Mono", "DejaVu Sans Mono", monospace; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
html, body { margin: 0; background: #fff; color: var(--ink); font-family: var(--fb); font-size: 13.4px; line-height: 1.45; }
h1, h2, h3, h4 { font-family: var(--fd); font-weight: 700; margin: 0; line-height: 1.05; letter-spacing: .005em; }
p { margin: 0; }
strong { font-weight: 700; }
a { color: inherit; text-decoration: none; }

/* Couverture */
.cover { min-height: 262mm; display: flex; flex-direction: column; gap: 18px; break-after: page; }
.cover-band { border-radius: 14px; padding: 30px 30px 26px; color: #fff; background: linear-gradient(135deg, #075f7e 0%, var(--pha) 55%, #1aa0c4 100%); display: flex; flex-direction: column; gap: 10px; }
.cover-band .kick { font-weight: 700; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; opacity: .9; }
.cover-band h1 { font-size: 50px; line-height: .98; }
.cover-band p { font-size: 16px; opacity: .95; }
.cover-band .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
.cover-band .chips span { background: rgba(255,255,255,.18); border: 1px solid rgba(255,255,255,.35); border-radius: 99px; padding: 3px 12px; font-weight: 600; font-size: 13px; }
.toc { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 22px; }
.toc-part h3 { font-size: 19px; color: var(--pha); display: flex; flex-direction: column; gap: 2px; padding-bottom: 6px; border-bottom: 2px solid var(--pha); margin-bottom: 6px; }
.toc-part h3 span { font-family: var(--fb); font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); }
.toc-part ol { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.toc-part a { display: flex; gap: 10px; align-items: flex-start; }
.toc-part .tn { flex: none; width: 24px; height: 24px; border-radius: 50%; background: var(--pha); color: #fff; display: grid; place-items: center; font: 700 12px var(--fm); }
.toc-part small { display: block; color: var(--muted); font-size: 12px; }
.how { margin-top: auto; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
.how > div { border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px; font-size: 12.5px; color: var(--muted); }
.how b { display: block; color: var(--ink); font-size: 13px; }
.note { font-size: 11.5px; color: var(--muted); }

/* Cours */
.course { break-before: page; }
.c-head { border-left: 8px solid var(--pha); background: linear-gradient(135deg, #e3f3f8, #fff 70%); border-radius: 12px; padding: 16px 18px 14px; display: flex; flex-direction: column; gap: 7px; margin-bottom: 14px; }
.c-kicker { display: flex; align-items: center; gap: 10px; font-size: 11.5px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
.c-num { background: var(--pha); color: #fff; border-radius: 99px; padding: 2px 10px; letter-spacing: .06em; }
.c-head h1 { font-size: 34px; color: #08506a; }
.c-prof { font-weight: 600; color: var(--muted); }
.hook { font-size: 14.5px; }
.c-toc { margin: 2px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 4px 6px; counter-reset: t; }
.c-toc li { counter-increment: t; font-size: 12px; border: 1px solid var(--line); background: #fff; border-radius: 99px; padding: 1px 9px; }
.c-toc li::before { content: counter(t) ". "; font-weight: 700; color: var(--pha); }
.sec { border-top: 4px solid var(--k); padding-top: 9px; margin-bottom: 16px; }
.sec > * + * { margin-top: 9px; }
.sec h2 { display: flex; align-items: center; gap: 9px; font-size: 23px; color: var(--k); break-after: avoid; }
.sec h2 .n { flex: none; width: 25px; height: 25px; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; font: 700 12px var(--fm); }
.ul { margin: 0; padding-left: 19px; display: flex; flex-direction: column; gap: 3px; }
.tab { border-collapse: collapse; width: 100%; font-size: 12.4px; border: 1px solid var(--line); }
.tab th { text-align: left; padding: 6px 8px; background: color-mix(in srgb, var(--k) 16%, #fff); font-family: var(--fd); font-size: 15px; font-weight: 700; vertical-align: bottom; }
.tab td { padding: 5px 8px; border-top: 1px solid var(--line); vertical-align: top; }
.tab tr { break-inside: avoid; }
.tab tbody tr:nth-child(even) td { background: color-mix(in srgb, var(--k) 5%, #fff); }
.tab td:first-child { font-weight: 600; }
.key, .warn { border-radius: 9px; padding: 8px 12px; border-left: 5px solid var(--k); background: color-mix(in srgb, var(--k) 10%, #fff); break-inside: avoid; }
.key::before, .warn::before { content: "À retenir"; display: block; font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .09em; color: var(--k); margin-bottom: 1px; }
.warn { border-left-color: var(--warn); background: color-mix(in srgb, var(--warn) 9%, #fff); }
.warn::before { content: "Attention, piège"; color: var(--warn); }
.defs, .grid, .stats, .cmp { display: grid; gap: 8px; }
.defs { grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); }
.grid { grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); }
.stats { grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); }
.cmp { grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); }
.defs > div, .grid > div { background: color-mix(in srgb, var(--k) 6%, #fff); border: 1px solid color-mix(in srgb, var(--k) 25%, var(--line)); border-radius: 9px; padding: 8px 10px; display: flex; flex-direction: column; gap: 2px; break-inside: avoid; }
.defs b, .grid b { color: var(--k); font-family: var(--fd); font-size: 16.5px; line-height: 1.1; }
.stats > div { border-radius: 10px; padding: 8px 10px; background: var(--k); color: #fff; display: flex; flex-direction: column; gap: 1px; break-inside: avoid; }
.stats b { font-family: var(--fd); font-size: 28px; line-height: 1; }
.stats span { font-size: 12px; line-height: 1.3; }
.steps { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 7px; counter-reset: st; }
.steps li { counter-increment: st; position: relative; flex: 1 1 140px; background: color-mix(in srgb, var(--k) 8%, #fff); border: 1px solid color-mix(in srgb, var(--k) 30%, var(--line)); border-radius: 9px; padding: 26px 10px 8px; font-size: 12.6px; break-inside: avoid; }
.steps li::before { content: counter(st); position: absolute; top: 6px; left: 9px; width: 18px; height: 18px; border-radius: 50%; background: var(--k); color: #fff; font: 700 10.5px/18px var(--fm); text-align: center; }
.steps li:not(:last-child)::after { content: "\\2192"; position: absolute; top: 4px; right: 8px; color: var(--k); font-weight: 700; font-family: "DejaVu Sans", sans-serif; }
.formula { display: flex; flex-direction: column; gap: 4px; align-items: center; text-align: center; padding: 10px; border-radius: 9px; background: color-mix(in srgb, var(--k) 9%, #fff); border: 2px dashed color-mix(in srgb, var(--k) 55%, var(--line)); break-inside: avoid; }
.formula code { font-family: var(--fm); font-size: 17px; font-weight: 500; color: var(--k); }
.formula span { font-size: 12.4px; color: var(--muted); }
.cmp > div { border-radius: 10px; overflow: hidden; border: 1px solid color-mix(in srgb, var(--k) 35%, var(--line)); break-inside: avoid; }
.cmp h4 { padding: 6px 10px; background: var(--k); color: #fff; font-size: 16.5px; }
.cmp ul { margin: 0; padding: 7px 10px 8px 26px; display: flex; flex-direction: column; gap: 3px; }
.end { border: 2px solid var(--pha); border-radius: 12px; padding: 12px 14px; background: linear-gradient(135deg, #e3f3f8, #fff); break-inside: avoid; }
.end h2 { font-size: 22px; color: #08506a; margin-bottom: 6px; }
.end ul { margin: 0; padding-left: 0; list-style: none; display: grid; grid-template-columns: 1fr 1fr; gap: 5px 16px; }
.end li { padding-left: 18px; position: relative; font-size: 12.8px; }
.end li::before { content: "\\2713"; position: absolute; left: 0; color: var(--good); font-weight: 700; font-family: "DejaVu Sans", sans-serif; }

/* Questions */
.qa-part { break-before: page; }
.qa-head { border-left: 8px solid var(--pha); background: linear-gradient(135deg, #e3f3f8, #fff 70%); border-radius: 12px; padding: 14px 18px; margin-bottom: 12px; }
.qa-head h1 { font-size: 32px; color: #08506a; }
.qa-head p { color: var(--muted); margin-top: 4px; }
.qa-course { margin-bottom: 14px; }
.qa-course h2 { font-size: 20px; color: #08506a; display: flex; align-items: center; gap: 9px; border-bottom: 2px solid var(--pha); padding-bottom: 4px; margin-bottom: 8px; break-after: avoid; }
.qa-course h2 .c-num { font-family: var(--fb); font-size: 11px; font-weight: 700; text-transform: uppercase; }
.qa { margin: 0; padding-left: 22px; columns: 2; column-gap: 22px; font-size: 12.2px; }
.qa > li { break-inside: avoid; margin-bottom: 7px; }
.qa > li::marker { font-weight: 700; color: var(--pha); }
.qa .q { font-weight: 600; }
.qa .vf { font-weight: 700; color: var(--pha); }
.qa .opts { list-style: upper-alpha; margin: 2px 0; padding-left: 18px; }
.qa .a { color: #34505f; background: #f0f6f8; border-radius: 6px; padding: 3px 7px; margin-top: 2px; }
.qa .a b { color: var(--good); }
`;

let html = '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Découverte des médicaments et produits de santé · Fiches de cours</title><style>' + css + "</style></head><body>";
html += '<section class="cover"><div class="cover-band"><div class="kick">LAS 2 STAPS · Mineure santé · Semestre 1</div><h1>Découverte des médicaments<br>et produits de santé</h1><p>Fiches de cours : tout le module, résumé et organisé pour réviser.</p>' +
  '<div class="chips"><span>' + ORDER.length + " cours</span><span>" + PARTS.length + " parties</span><span>Encadrés « À retenir » et « pièges »</span><span>" + nQ + ' questions corrigées</span></div></div>' +
  '<nav class="toc">' + toc + "</nav>" +
  '<div class="how"><div><b>Chaque cours</b>s\'ouvre sur une page neuve, avec son plan et l\'idée clé.</div><div><b>Les encadrés</b>bleus = à retenir, orange = pièges classiques des QCM.</div><div><b>« L\'essentiel »</b>en fin de cours : à savoir réciter avant l\'examen.</div></div>' +
  '<p class="note">Fiches de révision rédigées à partir des cours magistraux du module et des fiches de prépa (Supmed). Elles résument le cours : en cas de doute, c\'est le cours de l\'enseignant qui fait foi.</p></section>';
num = 0;
ORDER.forEach(id => { num++; html += course(id, num); });
html += '<section class="qa-part" id="qa"><div class="qa-head"><h1>Questions d\'entraînement corrigées</h1><p>' + nQ + " questions (questions de cours, vrai ou faux, QCM), dans l'ordre des cours. Cache la réponse, réponds, puis vérifie.</p></div>";
num = 0;
ORDER.forEach(id => { num++; html += qa(id, num); });
html += "</section></body></html>";

(async () => {
  const tmp = OUT.replace(/\.pdf$/i, "") + ".html";
  fs.writeFileSync(tmp, html);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("requestfailed", r => errors.push("échec : " + r.url()));
  await page.goto("file://" + tmp, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const loaded = await page.evaluate(() => [...document.fonts].filter(f => f.status === "loaded").map(f => f.family + " " + f.weight));
  const opts = {
    path: OUT, format: "A4", printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate: '<div style="width:100%;font-size:8px;font-family:Inter,DejaVu Sans,sans-serif;color:#586874;padding:0 14mm;display:flex;justify-content:space-between"><span>Découverte des médicaments et produits de santé · Fiches de cours</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'
  };
  try { await page.pdf(Object.assign({ outline: true, tagged: true }, opts)); } catch (e) { await page.pdf(opts); }
  await browser.close();
  fs.unlinkSync(tmp);
  console.log(JSON.stringify({ out: OUT, cours: ORDER.length, questions: nQ, fonts: loaded, errors }));
})();
