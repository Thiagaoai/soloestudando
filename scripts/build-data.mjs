// Gera os dados compactos em public/data a partir das fontes abertas baixadas
// em .cache/raw (veja scripts/fetch-sources.sh). Uso: npm run data
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const RAW = path.join(ROOT, '.cache/raw');
const OUT = path.join(ROOT, 'public/data');
const books = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/books.json'), 'utf8'));
const byId = Object.fromEntries(books.map((b) => [b.id, b]));
const byOsis = Object.fromEntries(books.map((b) => [b.osis, b]));
const byEbible = Object.fromEntries(books.map((b) => [b.ebible, b]));

const only = process.argv.slice(2);
const want = (k) => only.length === 0 || only.includes(k);

function write(rel, data) {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify(data));
}
const readLines = (f) => fs.readFileSync(f, 'utf8').split(/\r?\n/);

// ---------------------------------------------------------------- textos
function buildVersions() {
  const versions = {
    blivre: 'porbr2018',
    bpm: 'porbrbsl',
    kjv: 'eng-kjv2006',
  };
  for (const [key, eb] of Object.entries(versions)) {
    const data = {};
    for (const line of readLines(path.join(RAW, `ebible/${eb}_vpl/${eb}_vpl.txt`))) {
      const m = line.match(/^(\S+) (\d+):(\d+) (.*)$/);
      if (!m) continue;
      const b = byEbible[m[1]];
      if (!b) continue; // deuterocanônicos ficam de fora
      const c = +m[2], v = +m[3];
      let t = m[4].trim();
      if (key === 'kjv') t = t.replace(/\[([^\]]*)\]/g, '‹$1›'); // itálicos da KJV
      ((data[b.id] ??= [])[c - 1] ??= [])[v - 1] = t;
    }
    for (const b of books) {
      const chs = data[b.id] || [];
      const out = [];
      for (let c = 0; c < b.chapters; c++) {
        const arr = chs[c] || [];
        const n = Math.max(arr.length, b.verses[c]);
        out.push(Array.from({ length: n }, (_, i) => arr[i] ?? ''));
      }
      write(`text/${key}/${b.id}.json`, out);
    }
    console.log('texto', key, 'ok');
  }
}

// ---------------------------------------------------------------- original
const REF_RE = /^([1-3]?[A-Z][a-z]{1,2})\.(\d+)\.(\d+)(?:[([{][^#]*)?#(\d+)=(\S+)$/;
const occ = { H: {}, G: {} };
const counts = { H: {}, G: {} };
function addOcc(strong, ref) {
  const L = strong[0];
  if (!/^[HG]\d{4}/.test(strong)) return;
  const num = +strong.slice(1, 5);
  if (L === 'H' && num >= 9000) return; // prefixos/sufixos não-lexicais
  const arr = (occ[L][strong] ??= []);
  if (arr[arr.length - 1] !== ref) arr.push(ref);
  counts[L][strong] = (counts[L][strong] || 0) + 1;
}

function buildHebrew() {
  const chapters = {};
  for (const f of ['TAHOT1', 'TAHOT2', 'TAHOT3', 'TAHOT4']) {
    for (const line of readLines(path.join(RAW, `step/${f}.txt`))) {
      const cols = line.split('\t');
      const m = cols[0].match(REF_RE);
      if (!m) continue;
      const [, bk, c, v, , type] = m;
      const heb = cols[1] || '';
      const translit = cols[2] || '';
      const gloss = cols[3] || '';
      const dstrong = cols[4] || '';
      const morph = cols[5] || '';
      const varMeaning = (cols[6] || '').trim();
      const root = (cols[8] || '').trim();
      // raiz em {chaves}
      const rootStrong = (dstrong.match(/\{([HA]?\d{4}[A-Za-z]?)\}/) || [])[1] || '';
      const w = [heb, translit, gloss, dstrong, morph];
      if (type !== 'L' || varMeaning) w.push(type, varMeaning);
      const key = `${bk}/${c}`;
      const ch = (chapters[key] ??= {});
      (ch[v] ??= []).push(w);
      const ref = `${bk}.${c}.${v}`;
      for (const s of dstrong.match(/H\d{4}[A-Za-z]?/g) || []) addOcc(s, ref);
      void root; void rootStrong;
    }
  }
  for (const [key, ch] of Object.entries(chapters)) write(`orig/${key}.json`, { lang: 'he', v: ch });
  console.log('hebraico ok', Object.keys(chapters).length, 'capítulos');
}

function buildGreek() {
  const chapters = {};
  for (const f of ['TAGNT1', 'TAGNT2']) {
    for (const line of readLines(path.join(RAW, `step/${f}.txt`))) {
      const cols = line.split('\t');
      const m = cols[0].match(REF_RE);
      if (!m) continue;
      const [, bk, c, v, , type] = m;
      const gm = (cols[1] || '').match(/^(.*?)\s*\(([^)]*)\)\s*$/);
      const greek = gm ? gm[1] : cols[1];
      const translit = gm ? gm[2] : '';
      const gloss = cols[2] || '';
      const [dstrong, morph] = (cols[3] || '').split('=');
      const lemmaGloss = cols[4] || '';
      const lemma = lemmaGloss.split('=')[0];
      const editions = (cols[5] || '').trim();
      const varMeaning = (cols[6] || '').trim();
      const spanish = (cols[8] || '').trim();
      const notes = (cols[13] || '').trim();
      const w = [greek, translit, gloss, dstrong, morph, lemma, spanish, type];
      if (!/^NKO$/.test(type) || varMeaning || notes) w.push(editions, varMeaning, notes);
      const key = `${bk}/${c}`;
      const ch = (chapters[key] ??= {});
      (ch[v] ??= []).push(w);
      if (dstrong) addOcc(dstrong, `${bk}.${c}.${v}`);
    }
  }
  for (const [key, ch] of Object.entries(chapters)) write(`orig/${key}.json`, { lang: 'gr', v: ch });
  console.log('grego ok', Object.keys(chapters).length, 'capítulos');
}

// ---------------------------------------------------------------- léxico
function loadStrongsJs(file, varName) {
  const src = fs.readFileSync(file, 'utf8');
  const ctx = { module: { exports: {} } };
  vm.runInNewContext(src + `\n;this.__d = ${varName};`, ctx);
  return ctx.__d;
}

function buildLexicon() {
  const sg = loadStrongsJs(path.join(RAW, 'strongs/greek.js'), 'strongsGreekDictionary');
  const sh = loadStrongsJs(path.join(RAW, 'strongs/hebrew.js'), 'strongsHebrewDictionary');
  const buckets = {};
  const put = (key, entry) => {
    const L = key[0];
    const num = parseInt(key.slice(1, 5), 10);
    const b = `${L}${String(Math.floor(num / 100)).padStart(2, '0')}`;
    (buckets[b] ??= {})[key] = entry;
  };
  const strongPD = (L, num) => {
    const d = (L === 'G' ? sg : sh)[`${L}${num}`];
    if (!d) return undefined;
    return { lemma: d.lemma, xlit: d.xlit || d.translit, pron: d.pron, def: d.strongs_def, kjv: d.kjv_def, der: d.derivation };
  };
  for (const [file, L] of [['TBESH', 'H'], ['TBESG', 'G']]) {
    let n = 0;
    for (const line of readLines(path.join(RAW, `step/${file}.txt`))) {
      const cols = line.split('\t');
      if (!/^[HG]\d{4}/.test(cols[0] || '')) continue;
      const dm = (cols[1] || '').match(/^([HG]\d{4}[A-Za-z]?)\s*=\s*(.*)$/);
      if (!dm) continue;
      const key = dm[1];
      const relation = dm[2].trim();
      const num = parseInt(key.slice(1, 5), 10);
      const e = {
        l: cols[3], t: cols[4], m: cols[5], g: cols[6],
      };
      if (relation) e.r = relation + ' ' + (cols[2] || '').trim();
      if (L === 'G' && cols[7]) e.d = cols[7].trim(); // Abbott-Smith (domínio público)
      if (L === 'H' && num >= 9000 && cols[7]) e.d = cols[7].trim();
      const s = num < 9000 ? strongPD(L, num) : undefined;
      if (s) e.s = s;
      e.n = counts[L][key] || 0;
      put(key, e);
      n++;
    }
    console.log('léxico', L, n);
  }
  for (const [b, entries] of Object.entries(buckets)) write(`lex/${b}.json`, entries);
  // ocorrências
  const ob = {};
  for (const L of ['H', 'G']) {
    for (const [key, refs] of Object.entries(occ[L])) {
      const num = parseInt(key.slice(1, 5), 10);
      const b = `${L}${String(Math.floor(num / 100)).padStart(2, '0')}`;
      (ob[b] ??= {})[key] = refs;
    }
  }
  for (const [b, entries] of Object.entries(ob)) write(`occ/${b}.json`, entries);
  console.log('ocorrências ok');
}

// ---------------------------------------------------------------- referências cruzadas
function osisRefToId(r) {
  const m = r.match(/^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)$/);
  if (!m) return null;
  const b = byOsis[m[1]];
  return b ? `${b.id}.${m[2]}.${m[3]}` : null;
}
function osisRangeToId(r) {
  const [a, z] = r.split('-');
  const A = osisRefToId(a);
  if (!A) return null;
  if (!z) return A;
  const Z = osisRefToId(z);
  if (!Z) return A;
  const [ab, ac, av] = A.split('.');
  const [zb, zc, zv] = Z.split('.');
  if (ab === zb && ac === zc) return `${A}-${zv}`;
  if (ab === zb) return `${A}-${zc}.${zv}`;
  return A;
}
function buildXrefs() {
  const per = {};
  for (const line of readLines(path.join(RAW, 'misc/cross_references.txt'))) {
    const [from, to, votes] = line.split('\t');
    if (!to || from === 'From Verse') continue;
    const F = osisRefToId(from);
    const T = osisRangeToId(to);
    if (!F || !T) continue;
    const [b, c, v] = F.split('.');
    ((per[b] ??= {})[`${c}:${v}`] ??= []).push([T, +votes]);
  }
  for (const [b, verses] of Object.entries(per)) {
    for (const k of Object.keys(verses)) {
      verses[k] = verses[k].filter((x) => x[1] > 0).sort((x, y) => y[1] - x[1]).slice(0, 25);
      if (!verses[k].length) delete verses[k];
    }
    write(`xref/${b}.json`, verses);
  }
  console.log('referências cruzadas ok');
}

// ---------------------------------------------------------------- confissões e catecismos
const CONFESSIONS = [
  // [arquivo, id, título PT, sigla, ano, tradição]
  ['westminster_confession_of_faith', 'cfw', 'Confissão de Fé de Westminster', 'CFW', 1647, 'Presbiteriana'],
  ['westminster_larger_catechism', 'cmw', 'Catecismo Maior de Westminster', 'CMW', 1647, 'Presbiteriana'],
  ['westminster_shorter_catechism', 'bcw', 'Breve Catecismo de Westminster', 'BCW', 1647, 'Presbiteriana'],
  ['heidelberg_catechism', 'ch', 'Catecismo de Heidelberg', 'CH', 1563, 'Reformada continental'],
  ['belgic_confession_of_faith', 'cb', 'Confissão Belga', 'CB', 1561, 'Reformada continental'],
  ['canons_of_dort', 'cd', 'Cânones de Dort', 'CD', 1619, 'Reformada continental'],
  ['london_baptist_1689', 'cfb', 'Confissão de Fé Batista de Londres (1689)', 'CFB 1689', 1689, 'Batista reformada'],
  ['1695_baptist_catechism', 'cbat', 'Catecismo Batista (1695)', 'CB 1695', 1695, 'Batista reformada'],
  ['keachs_catechism', 'keach', 'Catecismo de Keach', 'Keach', 1693, 'Batista reformada'],
  ['puritan_catechism', 'pur', 'Catecismo Puritano (Spurgeon)', 'CP', 1855, 'Batista reformada'],
  ['second_helvetic_confession', 'csh', 'Segunda Confissão Helvética', '2CH', 1566, 'Reformada continental'],
  ['first_helvetic_confession', 'cph', 'Primeira Confissão Helvética', '1CH', 1536, 'Reformada continental'],
  ['scots_confession', 'ce', 'Confissão Escocesa', 'CE', 1560, 'Presbiteriana'],
  ['french_confession_of_faith', 'cf', 'Confissão Francesa (Galicana)', 'CG', 1559, 'Reformada continental'],
  ['first_confession_of_basel', 'basel', 'Primeira Confissão de Basileia', 'CBs', 1534, 'Reformada continental'],
  ['tetrapolitan_confession', 'tetra', 'Confissão Tetrapolitana', 'CT', 1530, 'Reformada continental'],
  ['consensus_tigurinus', 'tig', 'Consenso de Zurique (Tigurinus)', 'CZ', 1549, 'Reformada continental'],
  ['zwinglis_67_articles', 'z67', '67 Artigos de Zuínglio', 'Z67', 1523, 'Reformada continental'],
  ['ten_theses_of_berne', 'berna', 'Dez Teses de Berna', 'TB', 1528, 'Reformada continental'],
  ['catechism_for_young_children', 'ccj', 'Catecismo para Crianças', 'CC', 1840, 'Presbiteriana'],
  ['abstract_of_principles', 'abs', 'Abstract of Principles', 'AP', 1858, 'Batista reformada'],
  ['apostles_creed', 'credo', 'Credo dos Apóstolos', 'CA', 710, 'Credos ecumênicos'],
  ['nicene_creed', 'niceno', 'Credo Niceno', 'CN', 381, 'Credos ecumênicos'],
  ['athanasian_creed', 'atan', 'Credo de Atanásio', 'CAt', 800, 'Credos ecumênicos'],
  ['chalcedonian_definition', 'calc', 'Definição de Calcedônia', 'DC', 451, 'Credos ecumênicos'],
];

// Extrai referências em linguagem natural (ex.: "Rom. 3:19", "1 Cor. 10:31; Rom. 11:36; Ps. 73:25-28")
const EN_BOOKS = (() => {
  const m = {};
  const add = (k, id) => (m[k.toLowerCase().replace(/[\s.]/g, '')] = id);
  for (const b of books) {
    add(b.en, b.id); add(b.osis, b.id); add(b.id, b.id);
  }
  const extra = {
    Gen: 'Gen', Ge: 'Gen', Exod: 'Exo', Ex: 'Exo', Lev: 'Lev', Num: 'Num', Deut: 'Deu', Dt: 'Deu', Josh: 'Jos', Judg: 'Jdg', Jdg: 'Jdg',
    '1Sam': '1Sa', '2Sam': '2Sa', '1Kings': '1Ki', '2Kings': '2Ki', '1Kgs': '1Ki', '2Kgs': '2Ki', '1Chron': '1Ch', '2Chron': '2Ch', '1Chr': '1Ch', '2Chr': '2Ch',
    Neh: 'Neh', Esth: 'Est', Ps: 'Psa', Psa: 'Psa', Psalm: 'Psa', Pss: 'Psa', Prov: 'Pro', Pr: 'Pro', Eccl: 'Ecc', Eccles: 'Ecc', Ecc: 'Ecc', Song: 'Sng', Cant: 'Sng',
    Isa: 'Isa', Is: 'Isa', Jer: 'Jer', Lam: 'Lam', Ezek: 'Ezk', Eze: 'Ezk', Dan: 'Dan', Hos: 'Hos', Obad: 'Oba', Mic: 'Mic', Nah: 'Nam', Hab: 'Hab', Zeph: 'Zep', Hag: 'Hag', Zech: 'Zec', Zec: 'Zec', Mal: 'Mal',
    Matt: 'Mat', Mat: 'Mat', Mt: 'Mat', Mk: 'Mrk', Mar: 'Mrk', Lk: 'Luk', Luk: 'Luk', Jn: 'Jhn', Joh: 'Jhn', Ac: 'Act', Rom: 'Rom', Ro: 'Rom',
    '1Cor': '1Co', '2Cor': '2Co', '1Co': '1Co', '2Co': '2Co', Gal: 'Gal', Eph: 'Eph', Phil: 'Php', Php: 'Php', Col: 'Col',
    '1Thess': '1Th', '2Thess': '2Th', '1Thes': '1Th', '2Thes': '2Th', '1Tim': '1Ti', '2Tim': '2Ti', Tit: 'Tit', Philem: 'Phm', Phlm: 'Phm', Heb: 'Heb', Jas: 'Jas', Jam: 'Jas',
    '1Pet': '1Pe', '2Pet': '2Pe', '1Pe': '1Pe', '2Pe': '2Pe', '1Jn': '1Jn', '2Jn': '2Jn', '3Jn': '3Jn', '1John': '1Jn', '2John': '2Jn', '3John': '3Jn', Rev: 'Rev', Re: 'Rev',
    IJohn: '1Jn', ICor: '1Co', IICor: '2Co',
  };
  for (const [k, v] of Object.entries(extra)) add(k, v);
  return m;
})();

function parseEnglishRefs(s, ctxBook) {
  // retorna lista de [bookId, ch, v1, v2]
  const out = [];
  let book = ctxBook || null;
  let chap = null;
  const parts = s.replace(/[–—]/g, '-').split(/;|,(?=\s*[1-3]?\s?[A-Z])/);
  for (let p of parts) {
    p = p.trim().replace(/\.$/, '');
    if (!p) continue;
    const m = p.match(/^((?:[1-3]|I{1,3})\s*[A-Za-z]+\.?|[A-Za-z]+\.?)\s*(\d+)(?::(\d+)(?:\s*-\s*(\d+))?)?((?:\s*,\s*\d+(?:\s*-\s*\d+)?)*)/);
    if (m) {
      const key = m[1].replace(/[\s.]/g, '').replace(/^III/, '3').replace(/^II/, '2').replace(/^I(?=[A-Z])/, '1').toLowerCase();
      const id = EN_BOOKS[key];
      if (!id) continue;
      book = id; chap = +m[2];
      if (m[3]) {
        out.push([book, chap, +m[3], m[4] ? +m[4] : +m[3]]);
        for (const extra of (m[5] || '').split(',').map((x) => x.trim()).filter(Boolean)) {
          const [a, z] = extra.split('-').map((x) => +x.trim());
          out.push([book, chap, a, z || a]);
        }
      } else {
        out.push([book, chap, 0, 0]);
      }
      continue;
    }
    // continuação: "16-19" ou "4:5" no mesmo livro
    const c = p.match(/^(\d+):(\d+)(?:-(\d+))?$/);
    if (c && book) { chap = +c[1]; out.push([book, chap, +c[2], c[3] ? +c[3] : +c[2]]); continue; }
    const v = p.match(/^(\d+)(?:-(\d+))?$/);
    if (v && book && chap) out.push([book, chap, +v[1], v[2] ? +v[2] : +v[1]]);
  }
  return out;
}

function expandOsisProof(r) {
  // "Ps.19.1-Ps.19.3" | "Rom.1.32" | "Rom.1" -> lista [bookId, ch, v1, v2]
  const [a, z] = r.split('-');
  const ma = a.match(/^([1-3]?[A-Za-z]+)\.(\d+)(?:\.(\d+))?$/);
  if (!ma) return [];
  const b = byOsis[ma[1]];
  if (!b) return [];
  const c = +ma[2];
  const v1 = ma[3] ? +ma[3] : 0;
  if (!z) return [[b.id, c, v1, v1]];
  const mz = z.match(/^(?:([1-3]?[A-Za-z]+)\.)?(\d+)(?:\.(\d+))?$/);
  if (!mz) return [[b.id, c, v1, v1]];
  const zc = mz[3] ? +mz[2] : c;
  const zv = mz[3] ? +mz[3] : +mz[2];
  if (zc === c) return [[b.id, c, v1, zv]];
  const res = [[b.id, c, v1, b.verses[c - 1] || v1]];
  for (let k = c + 1; k < zc; k++) res.push([b.id, k, 1, b.verses[k - 1] || 1]);
  res.push([b.id, zc, 1, zv]);
  return res;
}

function buildConfessions() {
  const index = {}; // bookId -> "c:v" -> [[docId, secKey]]
  const docsMeta = [];
  const wsc = JSON.parse(fs.readFileSync(path.join(RAW, '../parsed/wsc_tws.json'), 'utf8'));
  const addIdx = (refs, docId, key) => {
    for (const [b, c, v1, v2] of refs) {
      if (!c) continue;
      const vs = v1 === 0 ? [0] : Array.from({ length: Math.max(1, v2 - v1 + 1) }, (_, i) => v1 + i);
      for (const v of vs) {
        const k = `${c}:${v}`;
        const arr = ((index[b] ??= {})[k] ??= []);
        if (!arr.some((x) => x[0] === docId && x[1] === key)) arr.push([docId, key]);
      }
    }
  };
  for (const [file, id, title, abbr, year, trad] of CONFESSIONS) {
    const fp = path.join(RAW, `creeds/${file}.json`);
    if (!fs.existsSync(fp)) { console.log('faltando', file); continue; }
    const src = JSON.parse(fs.readFileSync(fp, 'utf8'));
    const meta = src.Metadata;
    const sections = []; // {k, label, title?, q?, a?, text, proofs:[{id, refs:[str]}]}
    const fmt = meta.CreedFormat;
    const proofsOf = (P) => (P || []).map((p) => ({ id: p.Id, refs: p.References }));
    const textRefs = (t) => parseEnglishRefs(Array.from(t.matchAll(/\(([^()]*\d+:\d+[^()]*)\)/g)).map((m) => m[1]).join('; '));
    if (id === 'bcw') {
      for (const q of wsc) {
        const k = String(q.n);
        const refs = parseEnglishRefs(q.proofs);
        sections.push({ k, label: `P. ${q.n}`, q: q.q, a: q.a, proofsText: q.proofs });
        addIdx(refs, id, k);
      }
    } else if (fmt === 'Catechism' || fmt === 'HenrysCatechism') {
      for (const q of src.Data) {
        const k = String(q.Number);
        const s = { k, label: `P. ${q.Number}`, q: q.Question, a: q.AnswerWithProofs || q.Answer };
        if (q.Proofs) s.proofs = proofsOf(q.Proofs);
        sections.push(s);
        for (const p of q.Proofs || []) for (const r of p.References) addIdx(expandOsisProof(r), id, k);
        if (!q.Proofs) addIdx(textRefs(q.Answer || ''), id, k);
      }
    } else if (fmt === 'Confession') {
      for (const ch of src.Data) {
        for (const sec of ch.Sections || []) {
          const k = `${ch.Chapter}.${sec.Section}`;
          const s = { k, label: `${ch.Chapter}.${sec.Section}`, title: ch.Title, text: sec.ContentWithProofs || sec.Content };
          if (sec.Proofs) s.proofs = proofsOf(sec.Proofs);
          sections.push(s);
          for (const p of sec.Proofs || []) for (const r of p.References) addIdx(expandOsisProof(r), id, k);
          if (!sec.Proofs) addIdx(textRefs(sec.Content || ''), id, k);
        }
      }
    } else {
      // Canon / Creed
      const list = Array.isArray(src.Data) ? src.Data : [{ Title: meta.Title, Content: src.Data.Content }];
      for (const a of list) {
        const k = String(a.Article ?? a.Number ?? sections.length + 1);
        const s = { k, label: a.Article ? `Art. ${a.Article}` : k, title: a.Title, text: a.ContentWithProofs || a.Content || a.Text || '' };
        if (a.Proofs) s.proofs = proofsOf(a.Proofs);
        sections.push(s);
        for (const p of a.Proofs || []) for (const r of p.References) addIdx(expandOsisProof(r), id, k);
        if (!a.Proofs) addIdx(textRefs(s.text), id, k);
      }
      if (!list.length) console.log('vazio', file);
    }
    write(`conf/doc/${id}.json`, { id, title, abbr, year, tradition: trad, en: meta.Title, authors: meta.Authors, source: meta.SourceUrl, attribution: meta.SourceAttribution, format: fmt, sections });
    docsMeta.push({ id, title, abbr, year, tradition: trad, en: meta.Title, n: sections.length, format: fmt });
  }
  for (const [b, verses] of Object.entries(index)) write(`conf/idx/${b}.json`, verses);
  write('conf/docs.json', docsMeta);
  console.log('confissões ok', docsMeta.length);
}

fs.mkdirSync(OUT, { recursive: true });
if (want('text')) buildVersions();
if (want('orig') || want('lex')) { buildHebrew(); buildGreek(); }
if (want('lex')) buildLexicon();
if (want('xref')) buildXrefs();
if (want('conf')) buildConfessions();
