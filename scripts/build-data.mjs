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
    bsb: 'engbsb', // Berean Standard Bible (domínio público desde 2023)
    rv: 'spaRV1909', // Reina-Valera 1909 (domínio público)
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
const glossCount = { H: {}, G: {} }; // campo semântico: glosas contextuais por dStrong
const STOP = new Set('he she it i you we they who whom which that to having was were will shall may might would should can could do did does am is are be been being has have had not let o the a an of for in and them him her us me my your his their our its this these those there all when as with on by from'.split(' '));
function normGloss(raw) {
  let w = (raw || '').toLowerCase().replace(/<[^>]*>/g, ' ').replace(/[\[\]().,;:!?¶"“”'’]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  while (w.length > 1 && STOP.has(w[0])) w.shift();
  while (w.length > 1 && STOP.has(w[w.length - 1])) w.pop();
  return w.join(' ');
}
function addGloss(L, strong, gloss) {
  const g = normGloss(gloss);
  if (!g || !strong) return;
  const m = (glossCount[L][strong] ??= {});
  m[g] = (m[g] || 0) + 1;
}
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
      if (rootStrong) {
        const segs = dstrong.split('/');
        const gi = segs.findIndex((x) => x.includes('{'));
        addGloss('H', 'H' + rootStrong.replace(/^[HA]/, ''), gloss.split('/')[gi] || gloss);
      }
      void root;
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
      if (dstrong && /[NK]/.test(type.replace(/\([^)]*\)/g, ''))) addGloss('G', dstrong.trim(), gloss);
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

// BDB (Brown-Driver-Briggs, 1906, domínio público; digitização Open Scriptures) -> HTML simples
function loadBDB() {
  const f = path.join(RAW, 'lex/BrownDriverBriggs.xml');
  if (!fs.existsSync(f)) return {};
  const xml = fs.readFileSync(f, 'utf8');
  const out = {};
  for (const m of xml.matchAll(/<entry id="([^"]+)"[^>]*>([\s\S]*?)<\/entry>/g)) {
    let h = m[2].replace(/<status[^>]*>[\s\S]*?<\/status>/g, '').replace(/<page[^>]*\/>/g, '');
    h = h
      .replace(/<sense n="([^"]*)">/g, '<br/><b>$1.</b> ').replace(/<sense>/g, '<br/>').replace(/<\/sense>/g, '')
      .replace(/<stem>([\s\S]*?)<\/stem>/g, '<b class="stem">$1</b>')
      .replace(/<asp>([\s\S]*?)<\/asp>/g, '<i>$1</i>')
      .replace(/<def>([\s\S]*?)<\/def>/g, '<b>$1</b>')
      .replace(/<pos>([\s\S]*?)<\/pos>/g, '<i>$1</i>')
      .replace(/<em>([\s\S]*?)<\/em>/g, '<i>$1</i>')
      .replace(/<w[^>]*>([\s\S]*?)<\/w>/g, '<span class="heb">$1</span>')
      .replace(/<foreign[^>]*>([\s\S]*?)<\/foreign>/g, '<i>$1</i>')
      .replace(/<ref r="([^"]+)"[^>]*>([\s\S]*?)<\/ref>/g, "<ref='$1'>$2</ref>")
      .replace(/<\/?(entry|section|part|lexicon)[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    out[m[1]] = h;
  }
  return out;
}

// Índice lexical OSHB: Strong (+ letra aumentada) -> verbete BDB e famílias de raízes
function loadLexicalIndex() {
  const f = path.join(RAW, 'lex/LexicalIndex.xml');
  if (!fs.existsSync(f)) return { byStrong: {}, entries: {} };
  const xml = fs.readFileSync(f, 'utf8');
  const entries = {};
  const byStrong = {};
  for (const m of xml.matchAll(/<entry id="([^"]+)">([\s\S]*?)<\/entry>/g)) {
    const id = m[1], b = m[2];
    const w = (b.match(/<w(?: xlit="([^"]*)")?>([^<]*)<\/w>/) || []);
    const xr = b.match(/<xref([^/]*)\/>/);
    const attr = (n) => (xr && (xr[1].match(new RegExp(n + '="([^"]*)"')) || [])[1]) || '';
    const et = b.match(/<etym(?: root="([^"]*)")? type="(main|sub)"[^>]*>([^<]*)<\/etym>|<etym type="(main|sub)"\/>/);
    const e = {
      id, w: w[2] || '', x: w[1] || '', pos: (b.match(/<pos>([^<]*)<\/pos>/) || [])[1] || '',
      def: (b.match(/<def>([^<]*)<\/def>/) || [])[1] || '',
      bdb: attr('bdb'), strong: attr('strong'), aug: attr('aug'), twot: attr('twot'),
      etymType: et ? (et[2] || et[4]) : '', root: et ? et[1] || '' : '', etym: et ? (et[3] || '').split(',').map((x) => x.trim()).filter(Boolean) : [],
    };
    entries[id] = e;
    if (e.strong) {
      const key = `H${e.strong.padStart(4, '0')}${(e.aug || '').toUpperCase()}`;
      byStrong[key] ??= e;
      byStrong[`H${e.strong.padStart(4, '0')}`] ??= e;
    }
  }
  return { byStrong, entries };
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
  const bdb = loadBDB();
  const LI = loadLexicalIndex();
  const dodson = {};
  const dodF = path.join(RAW, 'lex/dodson.csv');
  if (fs.existsSync(dodF)) {
    for (const line of readLines(dodF).slice(1)) {
      const c = line.split('\t').map((x) => x.replace(/^"|"$/g, ''));
      if (c[0]) dodson['G' + c[0].padStart(4, '0')] = [c[3], c[4]];
    }
  }
  // famílias gregas pela etimologia de Strong ("from G25")
  const gParents = {}, gKids = {};
  for (const [k, d] of Object.entries(sg)) {
    const me = 'G' + k.slice(1).padStart(4, '0');
    const ps = [...new Set(((d.derivation || '').match(/G\d+/g) || []).map((x) => 'G' + x.slice(1).padStart(4, '0')))].filter((x) => x !== me);
    gParents[me] = ps;
    for (const p of ps) (gKids[p] ??= []).push(me);
  }
  const hParents = {}, hKids = {};
  for (const [k, d] of Object.entries(sh)) {
    const me = 'H' + k.slice(1).padStart(4, '0');
    const ps = [...new Set(((d.derivation || '').match(/H\d+/g) || []).map((x) => 'H' + x.slice(1).padStart(4, '0')))].filter((x) => x !== me);
    hParents[me] = ps;
    for (const p of ps) (hKids[p] ??= []).push(me);
  }
  const liStrong = (e) => (e && e.strong ? `H${e.strong.padStart(4, '0')}${(e.aug || '').toUpperCase()}` : '');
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
      // campo semântico (glosas contextuais mais frequentes)
      const gc = glossCount[L][key];
      if (gc) e.sr = Object.entries(gc).sort((a, b) => b[1] - a[1]).slice(0, 14);
      const base = key.slice(0, 5);
      if (L === 'G') {
        if (dodson[base]) e.dod = dodson[base];
        if (gParents[base]?.length) e.par = gParents[base];
        if (gKids[base]?.length) e.kid = gKids[base].slice(0, 40);
      } else if (num < 9000) {
        const li = LI.byStrong[key] || LI.byStrong[base];
        if (li) {
          if (li.bdb && bdb[li.bdb]) e.bdb = bdb[li.bdb];
          if (li.twot) e.twot = li.twot;
          // família da raiz (OSHB): sobe até a entrada principal e lista seus derivados
          let root = li;
          if (li.etymType === 'sub' && li.etym[0] && LI.entries[li.etym[0]]) root = LI.entries[li.etym[0]];
          const members = root.etymType === 'main' ? root.etym.map((id) => LI.entries[id]).filter(Boolean) : [];
          if (members.length || root !== li) {
            e.fam = {
              root: { w: root.w, x: root.x, def: root.def, pos: root.pos, s: liStrong(root), r: root.root },
              m: members.map((x) => ({ w: x.w, x: x.x, def: x.def, pos: x.pos, s: liStrong(x) })),
            };
          }
        }
        if (hParents[base]?.length) e.par = hParents[base];
        if (hKids[base]?.length) e.kid = hKids[base].slice(0, 40);
      }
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
  ['london_baptist_1644', 'cfl', 'Primeira Confissão de Fé Batista de Londres (1644)', 'CFL 1644', 1644, 'Batista reformada'],
  ['philadelphia_1742', 'cfph', 'Confissão de Fé de Filadélfia (1742)', 'CF Filadélfia', 1742, 'Batista reformada'],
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
  ['thirty_nine_articles', 'art39', 'Trinta e Nove Artigos de Religião', '39 Art.', 1571, 'Anglicana reformada'],
  ['irish_articles', 'irl', 'Artigos Irlandeses de Religião', 'AI', 1615, 'Anglicana reformada'],
  ['lambeth_articles', 'lamb', 'Artigos de Lambeth', 'AL', 1595, 'Anglicana reformada'],
  ['savoy_schaff', 'savoy', 'Declaração de Savoy (alterações à Confissão de Westminster)', 'Savoy', 1658, 'Congregacional'],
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
