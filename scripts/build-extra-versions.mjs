// Traduções em português abertas, do eBible.org (texto sem alterações; licença CC BY-SA 4.0):
//   onbv = Biblica® Open Nova Bíblia Viva 2007 (Bíblia toda) — © 2007, 2010 Biblica, Inc.
//   blt  = Bíblia Livre Para Todos (só NT) — © 2022 Free Bible Ministry, Inc.
//   tft  = A Bíblia Sagrada, Tradução para Tradutores (só NT) — © 2018 Ellis W. Deibler, Jr.
// Entrada: .cache/raw/ebible/{id}_vpl/{id}_vpl.txt (https://ebible.org/Scriptures/{id}_vpl.zip).
// Saída: public/data/text/{chave}/{livro}.json; depois rode scripts/split-text.mjs.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const books = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/books.json"), "utf8"));
const byEbible = Object.fromEntries(books.map((b) => [b.ebible, b]));
const VERSIONS = { onbv: "poronbv", blt: "porblt", tft: "portft" };

for (const [key, eb] of Object.entries(VERSIONS)) {
  const src = path.join(ROOT, `.cache/raw/ebible/${eb}_vpl/${eb}_vpl.txt`);
  if (!fs.existsSync(src)) {
    console.log("faltando", src);
    continue;
  }
  const data = {};
  let n = 0;
  for (const line of fs.readFileSync(src, "utf8").split(/\r?\n/)) {
    const m = line.match(/^(\S+) (\d+):(\d+) (.*)$/);
    if (!m) continue;
    const b = byEbible[m[1]];
    if (!b) continue;
    ((data[b.id] ??= [])[+m[2] - 1] ??= [])[+m[3] - 1] = m[4].trim();
    n++;
  }
  for (const b of books) {
    const chs = data[b.id] || [];
    const out = [];
    for (let c = 0; c < b.chapters; c++) {
      const arr = chs[c] || [];
      out.push(Array.from({ length: Math.max(arr.length, b.verses[c]) }, (_, i) => arr[i] ?? ""));
    }
    const f = path.join(ROOT, `public/data/text/${key}/${b.id}.json`);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify(out));
  }
  console.log("texto", key, n, "versículos");
}
