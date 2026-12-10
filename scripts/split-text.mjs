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
