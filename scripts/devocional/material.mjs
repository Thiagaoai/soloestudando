// Mostra o material do app para um estudo (para redigir o arquivo de autoria):
//   node scripts/devocional/material.mjs Isa.7.10-16 14 [--comm=200]
// Imprime: texto (Bíblia Livre), palavras do versículo-foco com Strong/morfologia, léxico, contexto do livro e episódios,
// cronologia/lugares do capítulo, referências cruzadas, confissões que citam o versículo e os comentários do versículo.
import {
  parseRef, passageText, origWords, mainStrong, lex, xrefs, xrefLabel, confIdx, confDoc, chMeta, eventsById, tsModules,
  commentary, commentaryVerse, COMMENTARIES, BOOK, placesById,
} from "./lib.mjs";

const [ref, focusArg, ...rest] = process.argv.slice(2);
const r = parseRef(ref);
const focus = focusArg ? +focusArg : r.v1;
const commMax = +(rest.find((a) => a.startsWith("--comm="))?.slice(7) || 2500);
const { CONTEXT, EPISODES } = await tsModules();

console.log(`# ${ref} (foco v.${focus})\n## Texto (BLIVRE)`);
for (const [v, t] of passageText(ref)) console.log(`${v} ${t}`);
const { lang, words } = origWords(r.book, r.ch, focus);
console.log(`\n## Original v.${focus} (${lang})`);
console.log(words.map((w, i) => `${i}:${w[0]}=${w[2]}[${mainStrong(w, lang)}|${w[4]}]`).join("  "));
if (process.env.LEXALL) for (const [i, w] of words.entries()) {
  const L = lex(mainStrong(w, lang));
  if (!L || L.occ.length > 1500) continue;
  console.log(`  ${i} ${L.key} ${L.entry.l} (${L.entry.t}) n=${L.occ.length} g=${L.entry.g} | ${(L.entry.s?.def || "").slice(0, 110)}`);
}
for (const a of rest.filter((a) => /^[HG]\d/.test(a))) {
  const L = lex(a);
  if (!L) continue;
  const e = L.entry;
  console.log(`\n### Léxico ${L.key}: ${e.l} (${e.t}) ${e.m} glosa=${e.g} n=${e.n}`);
  if (L.pt) console.log("PT:", JSON.stringify(L.pt).slice(0, 900));
  if (e.s) console.log("Strong:", JSON.stringify(e.s).slice(0, 700));
  if (e.d) console.log("Abbott-Smith:", e.d.slice(0, 700));
  if (e.bdb) console.log("BDB:", e.bdb.replace(/<[^>]+>/g, "").slice(0, 900));
  if (e.sr) console.log("Campo semântico:", JSON.stringify(e.sr.slice(0, 8)));
  console.log("Ocorrências (amostra):", L.occ.slice(0, 25).join(" "), `… total ${L.occ.length}`);
}
const C = CONTEXT[r.book];
console.log(`\n## Contexto do livro ${r.book}`);
for (const k of ["autor", "data", "destinatarios", "cenario", "contexto", "proposito", "cristo"]) console.log(`- ${k}: ${C[k]}`);
console.log("- lugares:", C.lugares.join(", "));
console.log("- fontes:", C.fontes.join(" | "));
for (const e of EPISODES.filter((e) => e.book === r.book && e.from <= r.ch && e.to >= r.ch)) console.log(`\n### Episódio: ${JSON.stringify(e)}`);
const m = chMeta(r.book, r.ch);
if (m) {
  console.log(`\n## Cronologia do capítulo: y=${JSON.stringify(m.y)}`);
  for (const e of eventsById(m.ev)) console.log(`- evento ${e.id}: ${e.t} (${e.y}) ${e.d} v:${e.v.slice(0, 5).join(",")}`);
  console.log("- lugares:", placesById(m.pl).map((p) => `${p.id}=${p.n}`).join("; "));
}
console.log(`\n## Referências cruzadas v.${focus}`);
console.log(xrefs(r.book, r.ch, focus).slice(0, 25).map(([x, n]) => `${x}(${xrefLabel(x)},${n})`).join(" "));
console.log(`\n## Confissões que citam ${r.ch}:${focus}`);
const seenC = new Set();
for (const v of [focus, ...Array.from({ length: r.v2 - r.v1 + 1 }, (_, i) => r.v1 + i).filter((x) => x !== focus)])
  for (const [doc, k] of confIdx(r.book, r.ch, v)) {
    if (seenC.has(doc + k)) continue;
    seenC.add(doc + k);
    const d = confDoc(doc);
    const s = d?.sections.find((s) => s.k === k);
    if (!s) continue;
    const body = (s.q ? `P: ${s.q} R: ${s.a}` : s.text || "").replace(/\s+/g, " ");
    console.log(`- [v${v}] ${doc}#${k} ${d.abbr} ${s.label} ${s.title || ""}: ${body.slice(0, +(process.env.CONF || 450))}`);
  }
console.log(`\n## Comentários v.${focus}`);
const ids = Object.keys(COMMENTARIES).filter((id) => !(id === "keil-delitzsch" && BOOK[r.book].testament === "NT"));
for (const id of ids) {
  const ch = await commentary(id, r.book, r.ch).catch(() => null);
  let t = commentaryVerse(ch, focus);
  if (!t && ch) {
    const keys = ch.content.filter((c) => c.type === "verse").map((c) => c.number).filter((n) => n <= focus);
    if (keys.length) t = `[seção v${keys[keys.length - 1]}] ` + commentaryVerse(ch, keys[keys.length - 1]);
  }
  if (t) console.log(`\n### ${id}\n${t.slice(0, commMax)}`);
}
