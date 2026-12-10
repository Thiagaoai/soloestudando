// Copia os comentários baixados (.cache/raw/commentaries) para public/data/comm/{id}/{livro}/{cap}.json
// com os códigos de livro do app. Opcional: sem isso, o app lê os mesmos textos da Free Use Bible API.
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(ROOT, '.cache/raw/commentaries');
const OUT = path.join(ROOT, 'public/data/comm');
const books = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/books.json'), 'utf8'));
const byUsfm = Object.fromEntries(books.map((b) => [b.usfm, b.id]));
if (!fs.existsSync(SRC)) { console.log('Nada a copiar: rode antes  node scripts/fetch-commentaries.mjs'); process.exit(0); }
let n = 0;
for (const id of fs.readdirSync(SRC)) {
  const dir = path.join(SRC, id);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const usfm of fs.readdirSync(dir)) {
    const bid = byUsfm[usfm];
    if (!bid) continue;
    for (const f of fs.readdirSync(path.join(dir, usfm))) {
      const o = path.join(OUT, id, bid, f);
      fs.mkdirSync(path.dirname(o), { recursive: true });
      fs.copyFileSync(path.join(dir, usfm, f), o);
      n++;
    }
  }
}
console.log('comentários copiados:', n);
