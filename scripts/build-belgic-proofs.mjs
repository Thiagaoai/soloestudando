// Textos-prova da Confissão Belga a partir da edição de Philip Schaff, The Creeds of Christendom, vol. III (1882),
// pp. 383–436, texto francês de 1580/1619 com as referências bíblicas marginais (CCEL, domínio público):
// https://ccel.org/ccel/schaff/creeds3/creeds3.iv.viii.html
// Acrescenta as referências a public/data/conf/doc/cb.json e ao índice public/data/conf/idx/{livro}.json.
// A Confissão Belga é a única com notas marginais nessa edição; os Cânones de Dort não trazem textos-prova marginais.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC_URL = 'https://ccel.org/ccel/schaff/creeds3/creeds3.iv.viii.html';
const CACHE = path.join(ROOT, '.cache/raw/schaff/creeds3.iv.viii.html');
const books = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/books.json'), 'utf8'));
const byOsis = Object.fromEntries(books.map((b) => [b.osis, b]));

if (!fs.existsSync(CACHE)) {
  fs.mkdirSync(path.dirname(CACHE), { recursive: true });
  const r = await fetch(SRC_URL);
  if (!r.ok) throw new Error(`CCEL ${r.status}`);
  fs.writeFileSync(CACHE, await r.text());
}
const full = fs.readFileSync(CACHE, 'utf8');
// só o corpo da confissão: do título do art. 1 ("DE NATURA DEI") até a lista de notas repetida no fim da página
const start = full.indexOf('DE NATURA DEI');
const endNotes = full.indexOf('id="fnf_');
if (start < 0) throw new Error('art. 1 não encontrado');
const html = full.slice(start, endNotes > start ? endNotes : undefined);

const roman = (s) => {
  const v = { I: 1, V: 5, X: 10, L: 50, C: 100 };
  let n = 0;
  for (let i = 0; i < s.length; i++) n += v[s[i]] < (v[s[i + 1]] || 0) ? -v[s[i]] : v[s[i]];
  return n;
};

// percorre o HTML em ordem: cabeçalhos "Art. N" da coluna francesa e as referências (âncoras scripRef)
const tok = /<span lang="fr"[^>]*>A<span class="sc"[^>]*>rt\.<\/span>\s*([IVXL]+)\.|<a class="scripRef"[^>]*name="_([0-9]?[A-Za-z]+)_(\d+)_(\d+)_(\d+)_(\d+)"/g;
const byArt = {}; // art -> Set(osis)
let art = 1;
for (const m of html.matchAll(tok)) {
  if (m[1]) { art = roman(m[1]); continue; }
  const [, , bk, c1, v1, c2, v2] = m;
  if (!byOsis[bk]) { console.warn('livro desconhecido', bk); continue; }
  const a = `${bk}.${+c1}${+v1 ? `.${+v1}` : ''}`;
  const z = +c2 === 0 || (+c2 === +c1 && +v2 === +v1) ? '' : `-${bk}.${+c2}${+v2 ? `.${+v2}` : ''}`;
  (byArt[art] ??= new Set()).add(a + z);
}

function expand(r) {
  const [a, z] = r.split('-');
  const [bk, c, v] = a.split('.');
  const b = byOsis[bk];
  const v1 = v ? +v : 0;
  if (!z) return [[b.id, +c, v1, v1]];
  const [, zc, zv] = z.split('.');
  if (+zc === +c) return [[b.id, +c, v1, zv ? +zv : v1]];
  const res = [[b.id, +c, v1, b.verses[+c - 1] || v1]];
  for (let k = +c + 1; k < +zc; k++) res.push([b.id, k, 1, b.verses[k - 1] || 1]);
  res.push([b.id, +zc, 1, zv ? +zv : 1]);
  return res;
}

const docPath = path.join(ROOT, 'public/data/conf/doc/cb.json');
const doc = JSON.parse(fs.readFileSync(docPath, 'utf8'));
const idx = {};
let nRefs = 0;
for (const s of doc.sections) {
  const refs = [...(byArt[+s.k] || [])];
  if (!refs.length) continue;
  s.proofs = [{ id: 1, refs }];
  s.proofsSource = 'Schaff, Creeds of Christendom III (1882), notas marginais';
  nRefs += refs.length;
  for (const r of refs) {
    for (const [b, c, v1, v2] of expand(r)) {
      const vs = v1 === 0 ? [0] : Array.from({ length: Math.max(1, v2 - v1 + 1) }, (_, i) => v1 + i);
      for (const v of vs) ((idx[b] ??= {})[`${c}:${v}`] ??= new Set()).add(s.k);
    }
  }
}
doc.proofsSource = `Textos-prova: Philip Schaff, The Creeds of Christendom, vol. III (1882), notas marginais do texto francês de 1580/1619 (domínio público) — ${SRC_URL}`;
fs.writeFileSync(docPath, JSON.stringify(doc));

let added = 0;
for (const [b, verses] of Object.entries(idx)) {
  const p = path.join(ROOT, `public/data/conf/idx/${b}.json`);
  const cur = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {};
  for (const [k, keys] of Object.entries(verses)) {
    const arr = (cur[k] ??= []);
    for (const key of keys) if (!arr.some((x) => x[0] === 'cb' && x[1] === key)) { arr.push(['cb', key]); added++; }
  }
  fs.writeFileSync(p, JSON.stringify(cur));
}
console.log(JSON.stringify({ artigos: Object.keys(byArt).length, referencias: nRefs, entradasIndice: added }));
