// Índice para buscar no texto original: lema, forma flexionada (com ou sem acentos/pontos) e transliteração
// -> números de Strong (que abrem o verbete com todas as ocorrências). Fonte: TAHOT/TAGNT (public/data/orig) e léxico.
// Saída: public/data/orig-index.json
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DATA = path.join(ROOT, 'public/data');
export const normOrig = (s) =>
  (s || '')
    .normalize('NFD')
    .replace(/[̀-֑ͯ-ׇ]/g, '') // acentos gregos, pontos e cantilação hebraicos
    .replace(/ς/g, 'σ')
    .toLowerCase()
    .replace(/[^a-zα-ωא-ת]/g, '');

const forms = {}; // forma normalizada -> {strong: contagem}
const add = (map, k, s, n = 1) => {
  if (!k || k.length < 2 || !s) return;
  const o = (map[k] ??= {});
  o[s] = (o[s] || 0) + n;
};
const strongOf = (lang, w) => {
  if (lang === 'gr') return (w[3] || '').trim().match(/^G\d{4}/)?.[0];
  const parts = (w[3] || '').split('/');
  const root = parts.find((p) => p.includes('{')) || parts[parts.length - 1];
  const m = root.match(/H?(\d{4})/);
  return m ? `H${m[1]}` : null;
};
for (const bk of fs.readdirSync(path.join(DATA, 'orig'))) {
  const dir = path.join(DATA, 'orig', bk);
  for (const f of fs.readdirSync(dir)) {
    const ch = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (const ws of Object.values(ch.v)) {
      for (const w of ws) {
        const s = strongOf(ch.lang, w);
        if (!s) continue;
        add(forms, normOrig(w[0].replace(/[/\\]/g, '')), s); // forma
        add(forms, normOrig((w[1] || '').replace(/[/.\-ʼʾʿ']/g, '')), s); // transliteração da forma
        if (ch.lang === 'he') for (const seg of w[0].split('/')) add(forms, normOrig(seg), s); // forma sem prefixos
      }
    }
  }
}
// lemas e transliterações do léxico
const lemmas = {};
for (const f of fs.readdirSync(path.join(DATA, 'lex'))) {
  const lex = JSON.parse(fs.readFileSync(path.join(DATA, 'lex', f), 'utf8'));
  for (const [k, e] of Object.entries(lex)) {
    const s = k.slice(0, 5);
    if (!lemmas[s]) lemmas[s] = [e.l, e.s?.xlit || e.t, e.g, e.n];
    add(forms, normOrig(e.l), s, 1000); // lema pesa mais
    add(forms, normOrig(e.s?.xlit || ''), s, 1000);
    add(forms, normOrig((e.t || '').replace(/[.\-]/g, '')), s, 1000);
  }
}
// compacta: forma -> strongs ordenados por frequência (no máximo 6)
const idx = {};
for (const [k, o] of Object.entries(forms)) idx[k] = Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([s]) => s);
const used = new Set(Object.values(idx).flat());
const lem = Object.fromEntries(Object.entries(lemmas).filter(([s]) => used.has(s)));
fs.writeFileSync(path.join(DATA, 'orig-index.json'), JSON.stringify({ f: idx, l: lem }));
console.log('formas indexadas:', Object.keys(idx).length, 'lemas:', Object.keys(lem).length);
