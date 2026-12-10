// Confissões batistas de domínio público, em formato Creeds.json (.cache/raw/creeds), com textos-prova:
// - Primeira Confissão de Londres (1644): texto e provas da The Reformed Reader (W. Pugh, apêndice),
//   conferidos com o Internet Modern History Sourcebook (Fordham University).
// - Confissão de Filadélfia (1742): The Reformed Reader (34 capítulos, provas por nota), conferida com a
//   Baptist History Homepage (texto) e com as provas da 1689 no Wikisource.
// - Textos-prova da Confissão de Londres de 1689: Wikisource, conferidos com os da Filadélfia
//   (que é a 1689 com os capítulos 23 e 31 acrescentados).
// Fontes baixadas em .cache/raw/baptist (ver scripts/fetch-sources.sh). Relatório: public/data/conf/_batistas.json
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const RAW = path.join(ROOT, '.cache/raw');
const B = path.join(RAW, 'baptist');
const books = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/books.json'), 'utf8'));

// ---------------------------------------------------------------- referências inglesas -> OSIS
const BK = (() => {
  const m = {};
  const add = (k, id) => (m[k.toLowerCase().replace(/[\s.]/g, '')] = id);
  for (const b of books) { add(b.en, b.id); add(b.osis, b.id); add(b.id, b.id); for (const a of b.aliases || []) add(a, b.id); }
  const extra = {
    Ge: 'Gen', Gn: 'Gen', Exod: 'Exo', Ex: 'Exo', Lev: 'Lev', Le: 'Lev', Num: 'Num', Nu: 'Num', Deut: 'Deu', Dt: 'Deu', De: 'Deu', Josh: 'Jos', Jos: 'Jos', Judg: 'Jdg', Jdg: 'Jdg', Ru: 'Rut',
    '1Sam': '1Sa', '2Sam': '2Sa', '1Sa': '1Sa', '2Sa': '2Sa', '1Kings': '1Ki', '2Kings': '2Ki', '1Kgs': '1Ki', '2Kgs': '2Ki', '1Ki': '1Ki', '2Ki': '2Ki',
    '1Chron': '1Ch', '2Chron': '2Ch', '1Chr': '1Ch', '2Chr': '2Ch', '1Ch': '1Ch', '2Ch': '2Ch', Ezr: 'Ezr', Neh: 'Neh', Ne: 'Neh', Esth: 'Est', Es: 'Est', Jb: 'Job',
    Ps: 'Psa', Psa: 'Psa', Psalm: 'Psa', Pss: 'Psa', Prov: 'Pro', Pr: 'Pro', Pro: 'Pro', Eccl: 'Ecc', Eccles: 'Ecc', Ecc: 'Ecc', Ec: 'Ecc', Song: 'Sng', Cant: 'Sng', So: 'Sng', SS: 'Sng',
    Isa: 'Isa', Is: 'Isa', Jer: 'Jer', Je: 'Jer', Lam: 'Lam', La: 'Lam', Ezek: 'Ezk', Eze: 'Ezk', Ezk: 'Ezk', Dan: 'Dan', Da: 'Dan', Hos: 'Hos', Ho: 'Hos', Joe: 'Jol', Am: 'Amo',
    Obad: 'Oba', Ob: 'Oba', Jon: 'Jon', Mic: 'Mic', Mi: 'Mic', Nah: 'Nam', Na: 'Nam', Hab: 'Hab', Zeph: 'Zep', Zep: 'Zep', Hag: 'Hag', Zech: 'Zec', Zec: 'Zec', Mal: 'Mal',
    Matt: 'Mat', Mat: 'Mat', Mt: 'Mat', Mk: 'Mrk', Mar: 'Mrk', Mr: 'Mrk', Lk: 'Luk', Luk: 'Luk', Lu: 'Luk', Jn: 'Jhn', Joh: 'Jhn', Ac: 'Act', Acts: 'Act', Rom: 'Rom', Ro: 'Rom',
    '1Cor': '1Co', '2Cor': '2Co', '1Co': '1Co', '2Co': '2Co', Gal: 'Gal', Ga: 'Gal', Eph: 'Eph', Phil: 'Php', Php: 'Php', Col: 'Col',
    '1Thess': '1Th', '2Thess': '2Th', '1Thes': '1Th', '2Thes': '2Th', '1Th': '1Th', '2Th': '2Th', '1Tim': '1Ti', '2Tim': '2Ti', '1Ti': '1Ti', '2Ti': '2Ti',
    Tit: 'Tit', Philem: 'Phm', Phlm: 'Phm', Heb: 'Heb', Jas: 'Jas', Jam: 'Jas', '1Pet': '1Pe', '2Pet': '2Pe', '1Pe': '1Pe', '2Pe': '2Pe', '1Peter': '1Pe', '2Peter': '2Pe',
    '1Jn': '1Jn', '2Jn': '2Jn', '3Jn': '3Jn', '1John': '1Jn', '2John': '2Jn', '3John': '3Jn', Jud: 'Jud', Jude: 'Jud', Rev: 'Rev', Re: 'Rev',
  };
  for (const [k, v] of Object.entries(extra)) add(k, v);
  return m;
})();
const byId = Object.fromEntries(books.map((b) => [b.id, b]));

/** "2Ti 3:15-17; Gal 1:8-9, 14:26,40; Jude v. 3" -> ["2Tim.3.15-2Tim.3.17", ...] */
function toOsis(s) {
  const out = [];
  let book = null, chap = null;
  const parts = s.replace(/[–—]/g, '-').replace(/\bv\.\s*/g, '').replace(/\bchaps?\.\s*/g, '').replace(/(\d)\s*;\s*(\d+,)/g, '$1; $2').split(/;|,(?=\s*[1-3]?\s?[A-Z])/);
  for (let p of parts) {
    p = p.trim().replace(/\.$/, '').replace(/(\d)\s+\.\s*(\d)/, '$1:$2');
    if (!p) continue;
    const m = p.match(/^((?:[1-3]|I{1,3})\s*[A-Za-z]+\.?|[A-Za-z]+\.?)\s*(\d+)(?:\s*[:.]\s*(\d+)(?:\s*-\s*(\d+))?)?((?:\s*,\s*\d+(?:\s*-\s*\d+)?)*)/);
    const push = (b, c, v1, v2) => {
      const o = byId[b].osis;
      if (!v1) out.push(`${o}.${c}`);
      else out.push(v2 && v2 !== v1 ? `${o}.${c}.${v1}-${o}.${c}.${v2}` : `${o}.${c}.${v1}`);
    };
    if (m) {
      const key = m[1].replace(/[\s.]/g, '').replace(/^III/, '3').replace(/^II/, '2').replace(/^I(?=[A-Z])/, '1').toLowerCase();
      const id = BK[key];
      if (!id) continue;
      book = id;
      // livros de um capítulo: "Jude 3" = versículo 3
      if (byId[id].chapters === 1 && !m[3]) { chap = 1; push(book, 1, +m[2], +m[2]); continue; }
      chap = +m[2];
      if (m[3]) {
        push(book, chap, +m[3], m[4] ? +m[4] : 0);
        for (const ex of (m[5] || '').split(',').map((x) => x.trim()).filter(Boolean)) {
          const [a, z] = ex.split('-').map((x) => +x.trim());
          push(book, chap, a, z || 0);
        }
      } else push(book, chap, 0, 0);
      continue;
    }
    const c = p.match(/^(\d+)\s*[:.]\s*(\d+)(?:\s*-\s*(\d+))?((?:\s*,\s*\d+(?:\s*-\s*\d+)?)*)$/);
    if (c && book) {
      chap = +c[1];
      push(book, chap, +c[2], c[3] ? +c[3] : 0);
      for (const ex of (c[4] || '').split(',').map((x) => x.trim()).filter(Boolean)) {
        const [a, z] = ex.split('-').map((x) => +x.trim());
        push(book, chap, a, z || 0);
      }
      continue;
    }
    const v = p.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (v && book && chap) push(book, chap, +v[1], v[2] ? +v[2] : 0);
  }
  return [...new Set(out)];
}

const strip = (h) =>
  h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|h\d|div)>/gi, '\n').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#8217;|&rsquo;/g, '’').replace(/&#8216;|&lsquo;/g, '‘').replace(/&#822[01];|&[lr]dquo;/g, '"').replace(/&#\d+;/g, ' ')
    .replace(/[ \t]+/g, ' ');
const read = (f) => fs.readFileSync(path.join(B, f), 'latin1');
const verseSet = (refs) => new Set(refs.map((r) => r.split('-')[0]));
const agree = (a, b) => {
  const A = verseSet(a), Bs = verseSet(b);
  if (!A.size && !Bs.size) return 1;
  let i = 0;
  for (const x of A) if (Bs.has(x)) i++;
  return (2 * i) / (A.size + Bs.size);
};
const out = (name, meta, data) => fs.writeFileSync(path.join(RAW, 'creeds', `${name}.json`), JSON.stringify({ Metadata: meta, Data: data }));
const report = {};
const ROMAN = (s) => { const v = { I: 1, V: 5, X: 10, L: 50 }; let n = 0; for (let i = 0; i < s.length; i++) { const a = v[s[i]], b = v[s[i + 1]] || 0; n += a < b ? -a : a; } return n; };

// ---------------------------------------------------------------- 1644
{
  const t = strip(read('rr1644.html')).replace(/\s+/g, ' ');
  const start = t.indexOf('I. That God as he is in himself');
  const notesStart = t.lastIndexOf('[1] 1 Tim');
  const body = t.slice(start, notesStart);
  const notes = {};
  for (const m of t.slice(notesStart).matchAll(/\[(\d+)\]\s*([^[]+)/g)) notes[m[1]] = m[2].replace(/The Reformed Reader Home Page[\s\S]*$/, '').trim();
  // artigos: numeral romano + ponto; numeração sequencial (o original repete/erra alguns numerais)
  const HEAD = /\s(?=[IVXL]{1,7}\.\s+(?:\[\d+\]\s*|\d\s+)?[A-Z])/;
  const parts = body.split(HEAD);
  // Fordham: mesma divisão; provas inline ("1) 1 Tim. 6:16 2) ...") no fim de cada artigo
  const fordham = strip(read('fordham1644.html')).replace(/\s+/g, ' ');
  const fBody = fordham.slice(fordham.indexOf('I. That God as He is'), fordham.lastIndexOf('FINIS') > 0 ? fordham.lastIndexOf('FINIS') : undefined);
  const fParts = fBody.split(HEAD).filter((x) => /^[IVXL]+\.\s/.test(x));
  const refsIn = (txt) => {
    // provas ficam no fim do artigo: a partir do marcador "1)" ou da primeira referência "Livro c:v"
    let i = txt.search(/\s1\)\s/);
    if (i < 0) i = txt.search(/(?:[1-3]\s?)?[A-Z][a-z]+\.?\s*\d+\s*:\s*\d+/);
    if (i < 0) return [];
    return toOsis(txt.slice(i).replace(/\s\d\)\s/g, '; ').replace(/\bwith\b/g, ';').replace(/\b\d+\s*(?:chapters?|chap\.?)\b/g, ''));
  };

  const data = [];
  const agreements = [];
  // um marcador solto depois do ponto final ("...Escrituras. [32] VIII.") é a nota de margem do artigo seguinte
  let carry = null;
  for (let p0 of parts) {
    let p = p0;
    const tail = p.match(/([.:;?!"])\s*\[(\d+)\]\s*$/);
    const next = tail ? tail[2] : null;
    if (tail) p = p.slice(0, tail.index + 1);
    if (carry) p = p.replace(/^([IVXL]+\.?\s+)/, `$1[${carry}] `);
    carry = next;
    const m = p.match(/^([IVXL]+)\.?\s+([\s\S]*)$/);
    if (!m) continue;
    const art = data.length + 1;
    const marks = [...m[2].matchAll(/\[(\d+)\]/g)].map((x) => x[1]);
    const proofs = marks.map((n, i) => ({ Id: i + 1, References: toOsis(notes[n] || '') })).filter((x) => x.References.length);
    const content = m[2].replace(/\s*\[\d+\]\s*/g, ' ').replace(/\s+([,.;:])/g, '$1').replace(/\s+/g, ' ').trim();
    const withProofs = (() => { let i = 0; return m[2].replace(/\s*\[\d+\]\s*/g, () => ` [${++i}] `).replace(/\s+/g, ' ').trim(); })();
    const norm = (x) => x.replace(/^[IVXL]+\.\s+/, '').replace(/\[\d+\]|\b\d\b/g, ' ').toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim().split(' ').slice(0, 6).join(' ');
    const key = norm(m[2]);
    const f = fParts.find((x) => norm(x) === key) || fParts[art - 1];
    if (f && proofs.length) agreements.push(agree(proofs.flatMap((x) => x.References), refsIn(f)));
    data.push({ Article: String(art), Title: '', Content: content, ContentWithProofs: withProofs, Proofs: proofs });
  }
  out('london_baptist_1644', {
    Title: 'First London Baptist Confession of Faith', Year: '1644', Authors: ['Sete igrejas batistas particulares de Londres', 'William Kiffin', 'Thomas Patient', 'John Spilsbury'],
    CreedFormat: 'Canon', SourceAttribution: 'Domínio público (1644). Texto: The Reformed Reader (W. Pugh); conferido com o Modern History Sourcebook (Fordham University).',
    SourceUrl: 'https://www.reformedreader.org/history/pugh/appendice01.htm',
  }, data);
  const avg = agreements.reduce((a, b) => a + b, 0) / (agreements.length || 1);
  report['1644'] = { artigos: data.length, artigos_fordham: fParts.length, com_provas: data.filter((d) => d.Proofs.length).length, conferidos_fordham: agreements.length, concordancia_media_provas: +avg.toFixed(2) };
}

// ---------------------------------------------------------------- Filadélfia (1742)
const phila = [];
{
  for (let c = 1; c <= 34; c++) {
    const h = read(`pc${String(c).padStart(2, '0')}.html`);
    const title = (strip((h.match(/<h\d[^>]*>([\s\S]*?)<\/h\d>/gi) || []).map((x) => x).find((x) => /Chapter|Of /i.test(strip(x))) || '') || '')
      .replace(/\s+/g, ' ').replace(/^.*?Chapter\s*\d+\s*[:.-]?\s*/i, '').trim();
    const notes = {};
    for (const m of h.matchAll(/<a name="fn(\d+)">[\s\S]*?<\/a>\s*\d+\.\s*([^<]*)/g)) notes[m[1]] = m[2].trim();
    const lis = [...h.matchAll(/<li>([\s\S]*?)<\/li>/gi)].map((x) => x[1]).filter((x) => /href="pc\d+\.htm#fn\d+"/.test(x) || strip(x).trim().length > 80);
    const sections = lis.map((li, i) => {
      const marks = [...li.matchAll(/#fn(\d+)"/g)].map((x) => x[1]);
      let k = 0;
      const withP = strip(li.replace(/<a href="pc\d+\.htm#fn\d+">\d+<\/a>/g, () => ` [${++k}] `)).replace(/\s+/g, ' ').trim();
      const content = withP.replace(/\s*\[\d+\]\s*/g, ' ').replace(/\s+([,.;:])/g, '$1').trim();
      return { Section: String(i + 1), Content: content, ContentWithProofs: withP, Proofs: marks.map((n, j) => ({ Id: j + 1, References: toOsis(notes[n] || '') })).filter((p) => p.References.length) };
    });
    const t2 = strip(h).match(/Chapter\s+\d+\s*[:.-]?\s*(Of [^\n]+)/i);
    phila.push({ Chapter: String(c), Title: (t2?.[1] || title || '').trim(), Sections: sections });
  }
  out('philadelphia_1742', {
    Title: 'Philadelphia Confession of Faith', Year: '1742', Authors: ['Associação Batista de Filadélfia', 'Benjamin Griffith', 'Jenkin Jones'],
    CreedFormat: 'Confession', SourceAttribution: 'Domínio público (1742). Texto e provas: The Reformed Reader; texto conferido com a Baptist History Homepage; provas conferidas com a Confissão de 1689 (Wikisource).',
    SourceUrl: 'https://www.reformedreader.org/ccc/pctoc.htm',
  }, phila);
  // conferência do texto com a Baptist History Homepage
  const bhh = strip(read('bhh_phila.html')).replace(/\s+/g, ' ').toLowerCase();
  const all = phila.flatMap((c) => c.Sections);
  const found = all.filter((s) => bhh.includes(s.Content.toLowerCase().replace(/[^a-z ]/g, '').split(' ').slice(2, 9).join(' ').trim()) || bhh.replace(/[^a-z ]/g, '').includes(s.Content.toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').slice(10, 60))).length;
  report.filadelfia = { capitulos: phila.length, paragrafos: all.length, com_provas: all.filter((s) => s.Proofs.length).length, paragrafos_conferidos_bhh: found };
}

// ---------------------------------------------------------------- provas da 1689 (Wikisource) + conferência com a Filadélfia
{
  const ws = fs.readFileSync(path.join(B, 'ws1689.txt'), 'utf8');
  const chapters = ws.split(/^==\s*Chapter\s+/m).slice(1);
  const proofs = {}; // "c.p" -> [osis]
  chapters.forEach((ch) => {
    const c = +ch.match(/^(\d+)/)[1];
    const paras = ch.split(/\n(?=\d+\.\s)/).slice(1);
    paras.forEach((p) => {
      const n = +p.match(/^(\d+)/)[1];
      const refs = [...p.matchAll(/\(\s*([^()]*\d+:\d+[^()]*)\)/g)].map((m) => m[1]).join('; ');
      proofs[`${c}.${n}`] = toOsis(refs);
    });
  });
  const raw = JSON.parse(fs.readFileSync(path.join(RAW, 'creeds/london_baptist_1689.json'), 'utf8'));
  const philaOf = (c) => (c < 23 ? c : c < 30 ? c + 1 : c + 2); // 1689 -> Filadélfia
  let n = 0, cmp = [], low = [];
  for (const ch of raw.Data) {
    for (const sec of ch.Sections) {
      const key = `${ch.Chapter}.${sec.Section}`;
      const refs = proofs[key] || [];
      if (!refs.length) continue;
      sec.Proofs = [{ Id: 1, References: refs }];
      n++;
      const ph = phila[philaOf(+ch.Chapter) - 1]?.Sections[+sec.Section - 1];
      if (ph) {
        const a = agree(refs, ph.Proofs.flatMap((p) => p.References));
        cmp.push(a);
        if (a < 0.6) low.push(key);
      }
    }
  }
  raw.Metadata.SourceAttribution = 'Public Domain. Textos-prova: Wikisource (1689 Baptist Confession of Faith), conferidos com a Confissão de Filadélfia (The Reformed Reader).';
  fs.writeFileSync(path.join(RAW, 'creeds/london_baptist_1689.json'), JSON.stringify(raw));
  report['1689_provas'] = { paragrafos_com_provas: n, conferidos_filadelfia: cmp.length, concordancia_media: +(cmp.reduce((a, b) => a + b, 0) / (cmp.length || 1)).toFixed(2), divergentes: low };
}

fs.mkdirSync(path.join(ROOT, 'public/data/conf'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'public/data/conf/_batistas.json'), JSON.stringify(report, null, 1));
console.log(JSON.stringify(report, null, 1));
