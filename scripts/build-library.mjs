// Biblioteca reformada: obras integrais de domínio público (textos da CCEL) divididas em seções,
// com índice de todas as citações bíblicas; e o Treasury of David de Spurgeon (edição Markdown CC0) por versículo.
// Saída: public/data/lib/{obra}/{n}.json, lib/{obra}/toc.json, lib/works.json, lib/idx/{livro}.json, tod/{salmo}.json
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const RAW = path.join(ROOT, '.cache/raw/lib');
const OUT = path.join(ROOT, 'public/data');
const books = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/books.json'), 'utf8'));
const works = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/library-works.json'), 'utf8'));
const write = (rel, d) => {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify(d));
};

// ---------------------------------------------------------------- nomes de livros (inglês antigo e moderno)
const BOOKMAP = (() => {
  const m = {};
  const add = (k, id) => (m[k.toLowerCase().replace(/[\s.]/g, '')] = id);
  for (const b of books) { add(b.en, b.id); add(b.osis, b.id); add(b.id, b.id); }
  const extra = {
    Gen: 'Gen', Exod: 'Exo', Ex: 'Exo', Lev: 'Lev', Numb: 'Num', Num: 'Num', Deut: 'Deu', Josh: 'Jos', Judg: 'Jdg', Judges: 'Jdg',
    '1Sam': '1Sa', '2Sam': '2Sa', '1Kings': '1Ki', '2Kings': '2Ki', '1Kgs': '1Ki', '2Kgs': '2Ki', '1Chron': '1Ch', '2Chron': '2Ch', '1Chr': '1Ch', '2Chr': '2Ch',
    Neh: 'Neh', Esth: 'Est', Ps: 'Psa', Psa: 'Psa', Psalm: 'Psa', Psalms: 'Psa', Prov: 'Pro', Eccl: 'Ecc', Eccles: 'Ecc', Cant: 'Sng', Song: 'Sng',
    Isa: 'Isa', Is: 'Isa', Isaiah: 'Isa', Jer: 'Jer', Lam: 'Lam', Ezek: 'Ezk', Dan: 'Dan', Hos: 'Hos', Obad: 'Oba', Mic: 'Mic', Nah: 'Nam',
    Hab: 'Hab', Zeph: 'Zep', Hag: 'Hag', Zech: 'Zec', Mal: 'Mal', Matt: 'Mat', Mat: 'Mat', Mt: 'Mat', Mk: 'Mrk', Lk: 'Luk', Jn: 'Jhn', Joh: 'Jhn',
    Rom: 'Rom', '1Cor': '1Co', '2Cor': '2Co', Gal: 'Gal', Eph: 'Eph', Phil: 'Php', Col: 'Col', '1Thess': '1Th', '2Thess': '2Th', '1Thes': '1Th', '2Thes': '2Th',
    '1Tim': '1Ti', '2Tim': '2Ti', Tit: 'Tit', Philem: 'Phm', Heb: 'Heb', Jas: 'Jas', Jam: 'Jas', '1Pet': '1Pe', '2Pet': '2Pe', '1Pe': '1Pe',
    '1John': '1Jn', '2John': '2Jn', '3John': '3Jn', '1Jn': '1Jn', Rev: 'Rev', Apoc: 'Rev', Acts: 'Act',
  };
  for (const [k, v] of Object.entries(extra)) add(k, v);
  return m;
})();
const byId = Object.fromEntries(books.map((b) => [b.id, b]));

const ROMAN = { i: 1, v: 5, x: 10, l: 50, c: 100 };
function roman(s) {
  let n = 0, prev = 0;
  for (const ch of s.toLowerCase().split('').reverse()) {
    const v = ROMAN[ch];
    if (!v) return NaN;
    n += v < prev ? -v : v;
    prev = Math.max(prev, v);
  }
  return n;
}

// "Rom. 8:28", "Rom. viii. 28", "1 Cor. 15:3", "I John ii. 1", "Ps. cxix. 105", "John 3:16-18"
const REF = /\b((?:[1-3]|I{1,3})\s?)?([A-Z][a-z]{1,12})\.?\s+([0-9]{1,3}|[ivxlc]{1,8})[.:,]\s?([0-9]{1,3})(?:\s?[-–]\s?([0-9]{1,3}))?/g;
function findRefs(text) {
  const out = [];
  for (const m of text.matchAll(REF)) {
    const num = (m[1] || '').trim().replace(/^III$/, '3').replace(/^II$/, '2').replace(/^I$/, '1');
    const id = BOOKMAP[(num + m[2]).toLowerCase()];
    if (!id) continue;
    if (!num && /^(Is|Ex|Job|Mark|Acts|Song|Dan|Numb|Lam)$/.test(m[2]) && !/\d/.test(m[3]) && m[3].length < 2) continue;
    const c = /\d/.test(m[3]) ? +m[3] : roman(m[3]);
    const v = +m[4];
    const b = byId[id];
    if (!c || !v || c > b.chapters || v > b.verses[c - 1]) continue;
    const v2 = m[5] ? Math.min(+m[5], b.verses[c - 1]) : v;
    out.push({ id, c, v, v2: v2 >= v ? v2 : v, at: m.index });
  }
  return out;
}

// ---------------------------------------------------------------- CCEL -> seções
function splitCcel(raw) {
  let t = raw.replace(/\r/g, '');
  const ix = t.search(/\n\s*Indexes\s*\n\s*_{20,}/);
  if (ix > 0) t = t.slice(0, ix);
  const parts = t.split(/\n[ \t]*_{20,}[ \t]*\n/);
  const secs = [];
  for (const p of parts.slice(1)) {
    const paras = p
      .split(/\n\s*\n/)
      .map((x) => x.replace(/\s*\n\s*/g, ' ').replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    if (!paras.length) continue;
    const clean = (x) => x.replace(/_{5,}/g, '').replace(/\s+—\s+—\s+/g, ' — ').replace(/^\s*—\s*|\s*—\s*$/g, '').trim();
    let title = clean(paras[0]);
    let body = paras.slice(1);
    if (/^(CHAPTER|BOOK|SECTION|PART|LETTER|LECTURE|SERMON|ARTICLE|QUESTION|DISCOURSE|MEDITATION|PREFACE)\b/i.test(title) && title.length < 40 && body.length) {
      title = `${title} ${body[0]}`;
      body = body.slice(1);
    }
    if (title.length > 160) { body = [title, ...body]; title = title.slice(0, 80) + '…'; }
    const isNotes = paras.every((x) => /^\[\d+\]/.test(x));
    if (isNotes && secs.length) { secs[secs.length - 1].p.push(...paras); continue; }
    secs.push({ t: title, p: body });
  }
  // cabeçalhos soltos ("BOOK FIRST.") são fundidos com a seção seguinte
  const merged = [];
  for (let i = 0; i < secs.length; i++) {
    const s = secs[i];
    if (s.p.join(' ').length < 120 && secs[i + 1]) { secs[i + 1].t = [s.t, secs[i + 1].t].filter(Boolean).join(' — '); if (s.p.length) secs[i + 1].p.unshift(...s.p); continue; }
    merged.push(s);
  }
  return merged.filter((s) => !/^Title:|Creator\(s\)/.test(s.t));
}

const idx = {}; // livro -> "c:v" -> [[obraIdx, secIdx]]
const catalog = [];
works.forEach((w, wi) => {
  const [a, n] = w.src.split('/');
  const f = path.join(RAW, `ccel-${a}-${n}.txt`);
  if (!fs.existsSync(f)) { console.log('faltando', f); return; }
  const secs = splitCcel(fs.readFileSync(f, 'utf8'));
  let cites = 0;
  secs.forEach((s, si) => {
    write(`lib/${w.id}/${si}.json`, s);
    const seen = new Set();
    for (const r of findRefs(s.p.join('\n'))) {
      for (let v = r.v; v <= r.v2; v++) {
        const k = `${r.c}:${v}`;
        const key = `${r.id}|${k}`;
        if (seen.has(key)) continue;
        seen.add(key);
        (((idx[r.id] ??= {})[k]) ??= []).push([wi, si]);
        cites++;
      }
    }
  });
  write(`lib/${w.id}/toc.json`, secs.map((s) => s.t));
  catalog.push({ ...w, n: secs.length, cites, url: `https://ccel.org/ccel/${a}/${n}` });
  console.log(w.id, secs.length, 'seções', cites, 'citações');
});
write('lib/works.json', works.map((w) => catalog.find((c) => c.id === w.id) || { ...w, n: 0 }));
for (const [b, vs] of Object.entries(idx)) write(`lib/idx/${b}.json`, vs);

// ---------------------------------------------------------------- Treasury of David
const todDir = fs.readdirSync(path.join(RAW, 'tod')).find((d) => d.startsWith('chspurgeon-tod'));
if (todDir) {
  let n = 0;
  for (const vol of fs.readdirSync(path.join(RAW, 'tod', todDir)).filter((d) => d.startsWith('volume'))) {
    for (const file of fs.readdirSync(path.join(RAW, 'tod', todDir, vol))) {
      const m = file.match(/^psalm-(\d+)\.md$/);
      if (!m) continue;
      const md = fs.readFileSync(path.join(RAW, 'tod', todDir, vol, file), 'utf8').replace(/^---[\s\S]*?---\s*/, '');
      const ps = +m[1];
      const sections = md.split(/\n## /);
      const intro = sections[0].replace(/^# .*\n/, '').trim();
      const exp = {}; // verso -> texto
      const notes = {}; // verso -> [texto]
      const hints = {};
      for (const sec of sections.slice(1)) {
        const [head, ...rest] = sec.split('\n');
        const body = rest.join('\n');
        if (/^Exposition/i.test(head)) {
          for (const part of body.split(/\n### /).slice(1)) {
            const [h, ...r] = part.split('\n');
            const vm = h.match(/Verses? (\d+)(?:\s*(?:to|-|–)\s*(\d+))?/i);
            if (vm) exp[vm[1]] = r.join('\n').trim();
          }
        } else if (/Notes|Quaint/i.test(head) || /Hints/i.test(head)) {
          const target = /Hints/i.test(head) ? hints : notes;
          for (const para of body.split(/\n\s*\n/)) {
            const pm = para.match(/^\*\*(Whole Psalm|Verses? (\d+)[^*]*?)\s*(?:&mdash;|—)?\s*\*\*\s*([\s\S]*)$/);
            if (!pm) continue;
            const k = pm[2] || '0';
            (target[k] ??= []).push(pm[3].trim());
          }
        }
      }
      write(`tod/${ps}.json`, { intro, exp, notes, hints });
      n++;
    }
  }
  // Salmo 119: um arquivo por estrofe, com "## Exposition Verse N" e subseções de notas/esboços
  const d119 = path.join(RAW, 'tod', todDir, 'volume-6', 'psalm-119');
  if (fs.existsSync(d119)) {
    const exp = {}, notes = {}, hints = {};
    let intro = '';
    for (const file of fs.readdirSync(d119)) {
      const md = fs.readFileSync(path.join(d119, file), 'utf8').replace(/^---[\s\S]*?---\s*/, '');
      if (file === '_index.md') { intro = md.replace(/^# .*\n/, '').trim(); continue; }
      for (const sec of md.split(/\n## Exposition Verse /).slice(1)) {
        const v = sec.match(/^(\d+)/)?.[1];
        if (!v) continue;
        const [e, ...subs] = sec.replace(/^\d+[^\n]*\n/, '').split(/\n### /);
        exp[v] = e.trim();
        for (const sub of subs) {
          const [h, ...r] = sub.split('\n');
          const body = r.join('\n').trim();
          if (!body) continue;
          ((/Hints/i.test(h) ? hints : notes)[v] ??= []).push(body);
        }
      }
    }
    write('tod/119.json', { intro, exp, notes, hints });
    n++;
  }
  console.log('Treasury of David:', n, 'salmos');
}
