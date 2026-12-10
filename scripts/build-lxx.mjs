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
  // Livros com ordem muito diferente na LXX: realinha cada versículo hebraico (KJV) ao versículo do Brenton
  // mais parecido, escolhendo entre os candidatos do TVTMS (todas as regras gregas, sem os testes de
  // identificação de esquema, que não batem com a numeração do Brenton) e validando pela tradução inglesa.
  const report = {};
  for (const bk of ALIGN_BOOKS) {
    const res = align(bk, rules, greek, eng, out[bk]);
    out[bk] = res.B;
    report[bk] = res.stats;
  }
  fs.writeFileSync(path.join(OUT, '_alinhamento.json'), JSON.stringify(report, null, 1));
  console.log('alinhamento LXX:', JSON.stringify(report));

  let n = 0;
  for (const [bk, B] of Object.entries(out)) {
    const b = byId[bk];
    const pad = (arr) => Array.from({ length: b.chapters }, (_, c) => Array.from({ length: (arr[c]?.length || 0) }, (_, v) => arr[c]?.[v] || ''));
    fs.writeFileSync(path.join(OUT, `${bk}.json`), JSON.stringify({ g: pad(B.g), e: pad(B.e), map: B.map }));
    n++;
  }
  console.log('LXX: livros gerados', n);
}

const ALIGN_BOOKS = ['Jer', 'Exo', '1Ki', 'Pro'];
const STOP = new Set('the and that unto shall with will thou thee thy them they their this have hath were from which upon there then when what into also your thine said saith lord shalt hast every said them whom before after against because these those even them over shall made make like neither nor than through about among under came come went thus behold'.split(' '));
const skel = (w) => {
  let x = w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/æ/g, 'e').replace(/œ/g, 'e').replace(/ph/g, 'f').replace(/[zc]/g, (m) => (m === 'z' ? 's' : 'k')).replace(/h/g, '');
  x = x.replace(/[aeiouy]/g, '');
  return x.slice(0, 3);
};
const toks = (t) => new Set((t || '').replace(/\[[^\]]*\]/g, ' ').toLowerCase().match(/[a-zæœ]+/g)?.filter((w) => w.length >= 4 && !STOP.has(w)).map(skel).filter((x) => x.length >= 2) || []);
const sim = (a, b) => {
  if (!a.size || !b.size) return 0;
  let i = 0;
  for (const x of a) if (b.has(x)) i++;
  return (2 * i) / (a.size + b.size);
};

function align(bk, rules, greek, eng, prev) {
  const b = byId[bk];
  const kjv = JSON.parse(fs.readFileSync(path.join(ROOT, `public/data/text/kjv/${bk}.json`), 'utf8'));
  const srcBk = bk === 'Est' ? 'Esg' : bk;
  const engKeys = eng.order.filter((k) => k.startsWith(srcBk + '.'));
  const engTok = new Map(engKeys.map((k) => [k, toks(eng.src.get(k))]));
  // candidatos do TVTMS: destino (hebraico) -> origens (grego)
  const cand = new Map();
  for (const r of rules) {
    if (!r.from.startsWith(bk + '.') || r.to.startsWith('Absent')) continue;
    const to = r.to.replace(/!.*$/, '').replace(/\.\d+$/, '');
    const from = r.from.replace(/!.*$/, '').replace(/\.\d+$/, '');
    if (!cand.has(to)) cand.set(to, new Set());
    cand.get(to).add(from);
  }
  const B = { g: [], e: [], map: {} };
  let total = 0, viaRule = 0, viaSearch = 0, same = 0, kept = 0;
  const missing = [];
  for (let c = 1; c <= b.chapters; c++) {
    for (let v = 1; v <= b.verses[c - 1]; v++) {
      total++;
      const target = `${bk}.${c}:${v}`;
      const t = toks(kjv[c - 1]?.[v - 1]);
      const opts = new Set([target, ...(cand.get(target) || [])]);
      let best = null, bs = 0;
      for (const o of opts) {
        const k = o.replace(/^Est\./, 'Esg.');
        if (!engTok.has(k)) continue;
        const s2 = sim(t, engTok.get(k));
        if (s2 > bs) { bs = s2; best = k; }
      }
      let how = best && best.split('.')[1] === `${c}:${v}` ? 'same' : 'rule';
      if (bs < 0.34) {
        // busca no livro todo (ordem diferente da LXX, ex.: Jeremias 25–51, Provérbios 24–31)
        let b2 = null, s2b = 0;
        for (const [k, tk] of engTok) {
          // Provérbios: só os blocos realmente deslocados na LXX (24–31), onde há muitos ditos parecidos
          if (bk === 'Pro' && (c < 24 || +k.split('.')[1].split(':')[0] < 24)) continue;
          const s3 = sim(t, tk);
          if (s3 > s2b) { s2b = s3; b2 = k; }
        }
        if (s2b >= 0.45 && s2b > bs + 0.1) { best = b2; bs = s2b; how = 'search'; }
      }
      if (!best || bs < 0.25) {
        // sem confirmação pela tradução: mantém o mapeamento padrão do TVTMS, se houver
        const pg = prev?.g[c - 1]?.[v];
        if (pg) {
          ((B.g[c - 1] ??= [])[v]) = pg;
          ((B.e[c - 1] ??= [])[v]) = prev.e[c - 1]?.[v] || '';
          if (prev.map[`${c}:${v}`]) B.map[`${c}:${v}`] = prev.map[`${c}:${v}`];
          kept++;
        } else missing.push(`${c}:${v}`);
        continue;
      }
      if (how === 'same') same++; else if (how === 'rule') viaRule++; else viaSearch++;
      const g = greek.src.get(best) || '';
      ((B.g[c - 1] ??= [])[v]) = g;
      ((B.e[c - 1] ??= [])[v]) = eng.src.get(best) || '';
      const lcv = best.split('.')[1];
      if (lcv !== `${c}:${v}`) B.map[`${c}:${v}`] = lcv;
    }
  }
  return { B, stats: { versiculos: total, mesma_numeracao: same, pelo_TVTMS: viaRule, por_semelhanca: viaSearch, padrao_sem_confirmacao: kept, sem_par: missing.length, sem_par_lista: missing } };
}

build();
