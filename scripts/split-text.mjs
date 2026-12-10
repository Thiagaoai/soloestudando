// Divide public/data/text/{versão}/{livro}.json em arquivos por capítulo
// (public/data/text/{versão}/{livro}/{cap}.json) para o app baixar só o capítulo aberto.
import fs from "node:fs";
import path from "node:path";
const root = path.resolve("public/data/text");
let n = 0;
for (const ver of fs.readdirSync(root)) {
  const dir = path.join(root, ver);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".json")) continue;
    if (f.startsWith('_')) continue;
    const book = f.slice(0, -5);
    const chs = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    fs.mkdirSync(path.join(dir, book), { recursive: true });
    chs.forEach((vs, i) => {
      fs.writeFileSync(path.join(dir, book, `${i + 1}.json`), JSON.stringify(vs));
      n++;
    });
  }
}
console.log(`${n} capítulos gravados`);

// arquivos combinados para a busca no navegador (um por versão; um por obra da biblioteca)
for (const ver of fs.readdirSync(root)) {
  const dir = path.join(root, ver);
  if (!fs.statSync(dir).isDirectory()) continue;
  const all = {};
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.json') && !f.startsWith('_')) all[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  fs.writeFileSync(path.join(dir, '_all.json'), JSON.stringify(all));
}
const lib = path.resolve('public/data/lib');
const works = JSON.parse(fs.readFileSync(path.join(lib, 'works.json'), 'utf8'));
for (const w of works) {
  const secs = Array.from({ length: w.n }, (_, i) => {
    const s = JSON.parse(fs.readFileSync(path.join(lib, w.id, `${i}.json`), 'utf8'));
    return { t: s.t, p: s.p };
  });
  fs.writeFileSync(path.join(lib, w.id, '_all.json'), JSON.stringify(secs));
}
console.log('arquivos de busca gravados');
