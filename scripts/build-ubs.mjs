// Dicionários abertos da UBS (CC BY-SA 4.0), em português, inglês e espanhol:
// - UBS Dictionary of the Greek New Testament (revisão do Louw-Nida, domínios semânticos, todas as referências)
// - UBS Dictionary of Biblical Hebrew (SDBH, domínios semânticos)
// Fonte: https://github.com/ubsicap/ubs-open-license (pasta dictionaries), clonada em .cache/raw/ubs.
// Saída: public/data/ubs/{pt|en|es}/{balde}.json (por Strong) e dom-{G|H}.json (palavras por domínio).
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(ROOT, '.cache/raw/ubs/dictionaries');
const OUT = path.join(ROOT, 'public/data/ubs');
const books = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/books.json'), 'utf8'));
const byN = Object.fromEntries(books.map((b) => [b.n, b]));
const LANGS = ['pt', 'en', 'es'];

const bucket = (s) => `${s[0]}${String(Math.floor(parseInt(s.slice(1, 5), 10) / 100)).padStart(2, '0')}`;
const normStrong = (s) => {
  const m = String(s).match(/^([HGA])(\d{1,4})/);
  return m ? `${m[1] === 'A' ? 'H' : m[1]}${m[2].padStart(4, '0')}` : null;
};
/** "04302101500046" -> [bookId, c, v] (livro BBB, capítulo CCC, versículo VVV, palavra WWWWW) */
const refOf = (code) => {
  const m = String(code).match(/^(\d{3})(\d{3})(\d{3})/);
  if (!m) return null;
  const b = byN[+m[1]];
  return b ? [b.id, +m[2], +m[3]] : null;
};
const refLabel = (r) => `${byN[books.find((b) => b.id === r[0]).n].abbr} ${r[1]}:${r[2]}`;
// remove a marcação {L:palavra<...>}, {S:códigos}, {D:...}, {N:...}
const clean = (s) =>
  (s || '')
    .replace(/\{L:([^<}]*)<[^>]*>\}/g, '$1')
    .replace(/\{S:([^}]*)\}/g, (_m, codes) => codes.trim().split(/\s+/).map(refOf).filter(Boolean).map(refLabel).join('; '))
    .replace(/\{N:[^}]*\}/g, '') // marcador de nota (ex.: {N:001}) — não é texto
    .replace(/\{D:([^}]*)\}/g, 'L-N $1') // remissão a outro verbete do Louw-Nida
    .replace(/\{[A-Z]:([^}]*)\}/g, '$1')
    .replace(/\[[a-z]\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

function build(kind, file, domFile, lang) {
  const data = JSON.parse(fs.readFileSync(path.join(SRC, kind, 'JSON', file), 'utf8'));
  const domains = JSON.parse(fs.readFileSync(path.join(SRC, kind, 'JSON', domFile), 'utf8'));
  const domName = {};
  for (const d of domains) {
    const loc = (d.SemanticDomainLocalizations || []).find((x) => x.LanguageCode === lang) || d.SemanticDomainLocalizations?.[0];
    if (loc) domName[d.Code] = loc.Label;
  }
  const buckets = {};
  const domIdx = {};
  let entries = 0;
  for (const e of data) {
    const strongs = [...new Set((e.StrongCodes || []).map(normStrong).filter(Boolean))];
    if (!strongs.length) continue;
    const meanings = [];
    let pos = '';
    for (const bf of e.BaseForms || []) {
      pos ||= (bf.PartsOfSpeech || []).join(', ');
      for (const m of bf.LEXMeanings || []) {
        const sense = (m.LEXSenses || []).find((s) => s.LanguageCode === lang) || (m.LEXSenses || [])[0];
        if (!sense) continue;
        const doms = [...(m.LEXDomains || []), ...(m.LEXSubDomains || [])].map((d) => ({ c: d.DomainCode, n: domName[d.DomainCode] || d.Domain }));
        const refs = [];
        const seen = new Set();
        for (const c of m.LEXReferences || []) {
          const r = refOf(c);
          if (!r) continue;
          const k = r.join('.');
          if (!seen.has(k)) { seen.add(k); refs.push(k); }
        }
        meanings.push({
          c: m.LEXEntryCode || '',
          d: doms,
          def: clean(sense.DefinitionLong || sense.DefinitionShort),
          gl: sense.Glosses || [],
          cm: clean(sense.Comments).slice(0, 4000),
          r: refs,
          ...(sense.AIGenerated ? { ai: 1 } : {}),
        });
        // índice de domínio: o mais específico (último) de cada sentido
        const dk = doms[doms.length - 1]?.c;
        if (dk) {
          const D = (domIdx[dk] ??= { n: domName[dk] || doms[doms.length - 1].n, w: [] });
          if (!D.w.some((w) => w[1] === strongs[0] && w[3] === (m.LEXEntryCode || ''))) D.w.push([e.Lemma, strongs[0], (sense.Glosses || [])[0] || '', m.LEXEntryCode || '']);
        }
      }
    }
    if (!meanings.length) continue;
    entries++;
    for (const s of strongs) {
      const B = (buckets[bucket(s)] ??= {});
      (B[s] ??= []).push({ l: e.Lemma, p: pos, m: meanings });
    }
  }
  const dir = path.join(OUT, lang);
  fs.mkdirSync(dir, { recursive: true });
  for (const [b, v] of Object.entries(buckets)) fs.writeFileSync(path.join(dir, `${b}.json`), JSON.stringify(v));
  fs.writeFileSync(path.join(dir, `dom-${kind === 'greek' ? 'G' : 'H'}.json`), JSON.stringify(domIdx));
  return { entries, buckets: Object.keys(buckets).length, domains: Object.keys(domIdx).length };
}

const report = {};
for (const lang of LANGS) {
  report[lang] = {
    grego: build('greek', `UBSGreekNTDic-v1.1-${lang}.JSON`, `UBSGreekNTDicLexicalDomains-v1.1-${lang}.JSON`, lang),
    hebraico: build('hebrew', `UBSHebrewDic-v0.9.4-${lang}.JSON`, `UBSHebrewDicLexicalDomains-v0.9.4-${lang}.JSON`, lang),
  };
}
console.log(JSON.stringify(report));
