// A. T. Robertson, Word Pictures in the New Testament — SÓ os volumes 1–4 (1930–1931), de domínio público.
// Os volumes 5 (1932: João e Hebreus) e 6 (1933: epístolas gerais e Apocalipse) tiveram o registro renovado em 1960
// (Broadman Press) e continuam protegidos nos EUA (até 2028 e 2029); ficam de fora.
// Fonte: CCEL (ThML), https://ccel.org/ccel/r/robertson_at/wp_{livro}.xml, em .cache/raw/rwp/.
// Saída: public/data/rwp/{livro}/{cap}.json = { "v": { "16": "<p>…</p>" } } e public/data/rwp/index.json.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const RAW = path.join(ROOT, ".cache/raw/rwp");
const OUT = path.join(ROOT, "public/data/rwp");
// arquivo CCEL -> livro do app (volumes 1–4)
const FILES = { matt: "Mat", mark: "Mrk", luke: "Luk", acts: "Act", romans: "Rom", "1cor": "1Co", "2cor": "2Co", gal: "Gal", eph: "Eph", phil: "Php", "1thes": "1Th", "2thes": "2Th", titus: "Tit" };

const ent = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
function clean(html) {
  return html
    .replace(/<scripRef[^>]*>([\s\S]*?)<\/scripRef>/g, "$1")
    .replace(/<(?!\/?(b|i)\b)[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

fs.rmSync(OUT, { recursive: true, force: true });
const index = {};
let notes = 0;
for (const [f, book] of Object.entries(FILES)) {
  const fp = path.join(RAW, `wp_${f}.xml`);
  if (!fs.existsSync(fp)) continue;
  const xml = fs.readFileSync(fp, "utf8");
  const chapters = {};
  for (const m of xml.matchAll(/<div1 title="Chapter (\d+)"[^>]*>([\s\S]*?)(?=<div1 |<\/ThML\.body>)/g)) {
    const ch = +m[1];
    let cur = null;
    for (const p of m[2].matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)) {
      const txt = clean(p[1]);
      if (!txt) continue;
      const vm = txt.match(/^(\d+):(\d+)\s+(.*)$/);
      if (vm && +vm[1] === ch) {
        cur = vm[2];
        const v = ((chapters[ch] ??= {})[cur] ??= []);
        v.push(ent(vm[3]));
        notes++;
      } else if (cur) chapters[ch][cur].push(ent(txt));
    }
  }
  for (const [ch, vs] of Object.entries(chapters)) {
    const out = Object.fromEntries(Object.entries(vs).map(([v, ps]) => [v, ps.map((x) => `<p>${x}</p>`).join("")]));
    fs.mkdirSync(path.join(OUT, book), { recursive: true });
    fs.writeFileSync(path.join(OUT, book, `${ch}.json`), JSON.stringify({ v: out }));
    (index[book] ??= []).push(+ch);
  }
}
for (const k of Object.keys(index)) index[k].sort((a, b) => a - b);
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(index));
console.log(`Robertson (vols. 1–4): ${notes} notas, ${Object.keys(index).length} livros`, Object.fromEntries(Object.entries(index).map(([k, v]) => [k, v.length])));
