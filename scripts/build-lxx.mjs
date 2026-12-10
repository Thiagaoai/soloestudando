// Septuaginta (texto grego de Brenton, 1851, domínio público) e tradução inglesa de Brenton, alinhadas à
// versificação da KJV/Almeida com as regras do TVTMS (Tyndale House / STEPBible, CC BY 4.0).
// Saída: public/data/lxx/{livro}.json  -> { g: string[][], e: string[][], map: {"c:v": "LXX c:v"} }
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const RAW = path.join(ROOT, '.cache/raw');
const OUT = path.join(ROOT, 'public/data/lxx');
const books = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/books.json'), 'utf8'));
const byEbible = Object.fromEntries(books.map((b) => [b.ebible, b]));
const byId = Object.fromEntries(books.map((b) => [b.id, b]));

// ---------------------------------------------------------------- texto-fonte (nomes de livro do TVTMS)
function loadSource(eb) {
  const src = new Map(); // "Psa.22:1" -> texto
  const order = []; // ordem das chaves
  for (const line of fs.readFileSync(path.join(RAW, `ebible/${eb}_vpl/${eb}_vpl.txt`), 'utf8').split('\n')) {
    const m = line.match(/^(\S+) (\d+):(\d+) (.*)$/);
    if (!m) continue;
    let code = m[1], c = +m[2];
    const v = +m[3];
    let bk;
    if (code === 'EZR') { bk = c <= 10 ? 'Ezr' : 'Neh'; if (c > 10) c -= 10; } // 2 Esdras = Esdras + Neemias
    else if (code === 'ESG') bk = 'Esg';
    else if (code === 'DNG') bk = 'Dan';
    else if (byEbible[code]) bk = byEbible[code].id;
    else continue;
    const k = `${bk}.${c}:${v}`;
    src.set(k, m[4].trim());
    order.push(k);
  }
  return { src, order };
}

// ---------------------------------------------------------------- TVTMS (versão expandida)
function loadRules() {
  const lines = fs.readFileSync(path.join(RAW, 'step/TVTMS.txt'), 'utf8').split('\n');
  const s = lines.findIndex((l) => l.startsWith('#DataStart(Expanded)'));
  const e = lines.findIndex((l) => l.startsWith('#DataEnd(Expanded)'));
  const rules = [];
  for (const l of lines.slice(s + 1, e)) {
    const c = l.split('\t');
    if (!c[0] || !/gr|brenton/i.test(c[0]) || !/^[1-3A-Z][A-Za-z0-9]*\.\d+:/.test(c[1] || '')) continue;
    if (/NETS/.test(c[0])) continue; // edição NETS (inglês moderno)
    const tests = [...c].reverse().find((x) => /=(Exist|NotExist|Last)|[<>]/.test(x || '')) || '';
    rules.push({ type: c[0], from: c[1].trim(), to: c[2].trim(), action: (c[3] || '').trim(), tests: tests.trim() });
  }
  return rules;
}

function makeTester(src) {
  const lastOf = new Map();
  for (const k of src.keys()) {
    const [bc, v] = k.split(':');
    lastOf.set(bc, Math.max(lastOf.get(bc) || 0, +v));
  }
  // normaliza "PSA.22:6" -> "Psa.22:6" e remove sufixos !a/!b
  const base = (r) => r.replace(/!.*$/, '').replace(/^([1-3]?)([A-Za-z])([A-Za-z]*)\./, (_m, d, f, rest) => `${d}${f.toUpperCase()}${rest.toLowerCase()}.`);
  const exists = (r) => {
    if (/Title|TextBeforeV1/.test(r)) return false;
    if (/:\d+\.\d+$/.test(r)) return false; // subversículos não existem no Brenton
    return src.has(base(r));
  };
  const len1 = (r) => (src.get(base(r)) || '').length;
  // expressões como "Mal.3:23*2" ou "Mal.3:22+Mal.3:24"
  const len = (expr) => expr.split('+').reduce((acc, term) => {
    const [ref, mul] = term.trim().split('*');
    return acc + len1(ref.trim()) * (mul ? +mul : 1);
  }, 0);
  return (tests) => {
    if (!tests) return true;
    return tests.split('&').every((t0) => {
      const t = t0.trim();
      let m;
      if ((m = t.match(/^(.+)=Exist$/))) return exists(m[1]);
      if ((m = t.match(/^(.+)=NotExist$/))) return !exists(m[1]);
      if ((m = t.match(/^(.+)=Last$/))) {
        const [bc, v] = base(m[1]).split(':');
        return lastOf.get(bc) === +v;
      }
      if ((m = t.match(/^(.+)<(.+)$/))) return len(m[1]) < len(m[2]);
      if ((m = t.match(/^(.+)>(.+)$/))) return len(m[1]) > len(m[2]);
      return true;
    });
  };
}

function build() {
  const rules = loadRules();
  const greek = loadSource('grcbrent');
  const eng = loadSource('eng-Brenton');
  const test = makeTester(greek.src);
  // aplica as regras cujos testes passam no texto grego de Brenton
  const fwd = new Map(); // fonte -> padrão
  let applied = 0;
  for (const r of rules) {
    if (r.to.startsWith('Absent')) continue;
    if (!test(r.tests)) continue;
    const from = r.from.replace(/!.*$/, '');
    if (fwd.has(from)) continue;
    fwd.set(from, r.to.replace(/!.*$/, '').replace(/\.\d+$/, ''));
    applied++;
  }
  console.log('regras TVTMS aplicadas:', applied, 'de', rules.length);
  // Correções manuais verificadas pelo conteúdo do Brenton (ordem de Ml 4:4-6 na LXX: Elias, corações, Moisés)
  const OVERRIDES = { 'Mal.3:22': 'Mal.4:5', 'Mal.3:23': 'Mal.4:6', 'Mal.3:24': 'Mal.4:4' };
  for (const [k, v] of Object.entries(OVERRIDES)) fwd.set(k, v);

  const out = {}; // bookId -> { g, e, map }
  const place = (stdRef, field, text, srcRef) => {
    const m = stdRef.match(/^([1-3]?[A-Za-z]+)\.(\d+):(\d+|Title)$/);
    if (!m) return;
    let bk = m[1] === 'Esg' ? 'Est' : m[1];
    if (!byId[bk]) return;
    const c = +m[2];
    const v = m[3] === 'Title' ? 0 : +m[3];
    const B = (out[bk] ??= { g: [], e: [], map: {} });
    const row = (B[field][c - 1] ??= []);
    row[v] = row[v] ? row[v] + ' ' + text : text;
    if (field === 'g') {
      const lxx = srcRef.replace(/^Neh\.(\d+)/, (_m, ch) => `2Es.${+ch + 10}`).replace(/^Ezr\./, '2Es.');
      const k = `${c}:${v}`;
      const [lb, lcv] = lxx.split('.');
      const label = `${lb === bk || (lb === 'Esg' && bk === 'Est') ? '' : lb + ' '}${lcv}`;
      if (`${c}:${v}` !== lcv || label.includes(' ')) B.map[k] = B.map[k] ? B.map[k] : label;
    }
  };
  for (const [field, data] of [['g', greek], ['e', eng]]) {
    for (const k of data.order) {
      const std = fwd.get(k) || k;
      place(std, field, data.src.get(k), k);
    }
  }
  fs.mkdirSync(path.join(OUT, 'nativo'), { recursive: true });
  // texto na numeração própria da LXX (para leitura direta, p.ex. Jeremias)
  const native = {};
  for (const k of greek.order) {
    const m = k.match(/^([1-3]?[A-Za-z]+)\.(\d+):(\d+)$/);
    let bk = m[1] === 'Esg' ? 'Est' : m[1];
    let c = +m[2];
    if (bk === 'Ezr' || bk === 'Neh') { if (bk === 'Neh') c += 10; bk = 'Ezr'; }
    ((native[bk] ??= {})[c] ??= []).push([+m[3], greek.src.get(k), eng.src.get(k) || '']);
  }
  for (const [bk, chs] of Object.entries(native)) fs.writeFileSync(path.join(OUT, 'nativo', `${bk}.json`), JSON.stringify(chs));
  let n = 0;
  for (const [bk, B] of Object.entries(out)) {
    const b = byId[bk];
    const pad = (arr) => Array.from({ length: b.chapters }, (_, c) => Array.from({ length: (arr[c]?.length || 0) }, (_, v) => arr[c]?.[v] || ''));
    fs.writeFileSync(path.join(OUT, `${bk}.json`), JSON.stringify({ g: pad(B.g), e: pad(B.e), map: B.map }));
    n++;
  }
  console.log('LXX: livros gerados', n);
}

build();
