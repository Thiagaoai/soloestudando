// Gramáticas ligadas à morfologia:
// - Hebraico: Gesenius' Hebrew Grammar (Gesenius–Kautzsch–Cowley, 1910; domínio público), texto dos §§ do Wikisource.
// - Grego: A. T. Robertson, A Grammar of the Greek New Testament in the Light of Historical Research (1914;
//   domínio público). O único texto digital é OCR com o grego corrompido, então o app abre a página
//   escaneada no Internet Archive (páginas conferidas no OCR).
// Saída: public/data/grammar.json
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const UA = { 'User-Agent': 'BibliaReformada-build/1.0 (research script)' };

// termo (como aparece na morfologia em português) -> §§ de Gesenius-Kautzsch
const GKC = {
  Qal: [43, 44], 'Qal passivo': [52], Nifal: [51], Piel: [52], Pual: [52], Hifil: [53], Hofal: [53], Hitpael: [54],
  Polel: [55, 72], Polal: [55], Hitpolel: [55, 72], Pilpel: [55], Poel: [55], Poal: [55], Hishtafel: [75],
  'perfeito (qatal)': [106], 'imperfeito (yiqtol)': [107], 'imperfeito consecutivo (wayyiqtol)': [111, 49], 'perfeito consecutivo (weqatal)': [112, 49],
  jussivo: [109, 48], coortativo: [108, 48], imperativo: [110, 46], 'infinitivo absoluto': [113], 'infinitivo construto': [114, 45],
  'particípio ativo': [116, 50], 'particípio passivo': [116, 50], 'particípio': [116, 50],
  construto: [89, 128], absoluto: [89], determinado: [126], 'artigo definido': [35, 126], dual: [88], plural: [87, 124], singular: [87],
  masculino: [80, 122], feminino: [80, 122], 'pronome pessoal': [32, 135], 'pronome demonstrativo': [34, 136], 'pronome relativo': [36, 138],
  'pronome interrogativo': [37, 137], sufixo: [58, 91], 'preposição': [101, 102, 119], 'conjunção': [104], 'interjeição': [105],
  'negação': [152], negativa: [152], 'marca de objeto direto (אֵת)': [117], 'he direcional': [90], 'nun paragógico': [47], 'he paragógico': [48],
  'conjunção consecutiva (waw consecutivo)': [49], 'numeral cardinal': [97, 134], 'numeral ordinal': [98], 'advérbio': [100], comparativo: [133],
};

// termo grego -> página impressa de Robertson (1914)
const ROB = {
  ativa: [799, 'Active voice'], 'média': [803, 'Middle voice'], passiva: [814, 'Passive voice'], 'média ou passiva': [803, 'Middle voice'],
  presente: [879, 'Present tense (durative)'], imperfeito: [882, 'Imperfect'], futuro: [870, 'Future'], aoristo: [831, 'Aorist (punctiliar action)'],
  perfeito: [892, 'Perfect'], 'mais-que-perfeito': [903, 'Past perfect'],
  indicativo: [914, 'Indicative mode'], subjuntivo: [924, 'Subjunctive'], optativo: [935, 'Optative'], imperativo: [941, 'Imperative'],
  infinitivo: [1051, 'Infinitive'], 'particípio': [1095, 'Participle'],
  nominativo: [456, 'Nominative'], vocativo: [461, 'Vocative'], acusativo: [466, 'Accusative'], genitivo: [491, 'Genitive'], dativo: [535, 'Dative'],
  'artigo definido': [754, 'The article'], pronome: [676, 'Pronouns'], 'pronome pessoal': [677, 'Personal pronouns'], 'pronome relativo': [711, 'Relative pronouns'],
  'pronome demonstrativo': [693, 'Demonstrative pronouns'], 'pronome interrogativo': [735, 'Interrogative pronouns'], 'pronome indefinido': [741, 'Indefinite pronouns'],
  'pronome reflexivo': [687, 'Reflexive pronouns'], 'pronome possessivo': [684, 'Possessive pronouns'], adjetivo: [650, 'Adjectives'], comparativo: [659, 'Comparison of adjectives'],
  superlativo: [669, 'Superlative'], 'advérbio': [544, 'Adverbs'], 'preposição': [553, 'Prepositions'], 'conjunção': [1177, 'Conjunctions'], 'interjeição': [1193, 'Interjections'],
  'partícula': [1142, 'Particles'], negativo: [1155, 'Negative particles'],
};

const strip = (h) =>
  h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<sup[\s\S]*?<\/sup>/gi, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|h\d|li|dd|dt)>/gi, '\n\n').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_m, n) => String.fromCodePoint(+n)).replace(/&quot;/g, '"').replace(/&#039;/g, "'")
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n\n').trim();

async function getJson(url, cacheF) {
  if (cacheF && fs.existsSync(cacheF)) return JSON.parse(fs.readFileSync(cacheF, 'utf8'));
  for (let tries = 0; tries < 8; tries++) {
    const body = await (await fetch(url, { headers: UA })).text();
    try {
      const j = JSON.parse(body);
      if (cacheF) { fs.mkdirSync(path.dirname(cacheF), { recursive: true }); fs.writeFileSync(cacheF, body); }
      return j;
    } catch {
      await new Promise((r) => setTimeout(r, 15000 * (tries + 1))); // limite de requisições da API: espera e tenta de novo
    }
  }
  throw new Error('Wikisource indisponível: ' + url);
}
const list = await getJson('https://en.wikisource.org/w/api.php?action=query&list=allpages&apprefix=Gesenius%27%20Hebrew%20Grammar/&aplimit=500&format=json', path.join(ROOT, '.cache/raw/grammar/gkc-list.json'));
const titleOf = {};
for (const p of list.query.allpages) {
  const m = p.title.match(/\/(\d+)\.\s*(.*)$/);
  if (m && !titleOf[+m[1]]) titleOf[+m[1]] = p.title;
}
const need = [...new Set(Object.values(GKC).flat())].sort((a, b) => a - b);
const sections = {};
for (const n of need) {
  const t = titleOf[n];
  if (!t) continue;
  const cacheF = path.join(ROOT, `.cache/raw/grammar/gkc-${n}.json`);
  let r = fs.existsSync(cacheF) ? JSON.parse(fs.readFileSync(cacheF, 'utf8')) : null;
  for (let tries = 0; !r && tries < 6; tries++) {
    const res = await fetch(`https://en.wikisource.org/w/api.php?action=parse&page=${encodeURIComponent(t)}&prop=text&format=json&formatversion=2&maxlag=5`, { headers: UA });
    const body = await res.text();
    try {
      r = JSON.parse(body);
      fs.mkdirSync(path.dirname(cacheF), { recursive: true });
      fs.writeFileSync(cacheF, body);
    } catch {
      await new Promise((res2) => setTimeout(res2, 4000 * (tries + 1))); // limite da API: espera e tenta de novo
    }
  }
  if (!r) continue;
  let text = strip(r.parse?.text || '');
  text = text.replace(/^[\s\S]*?(?=§\s*\d+|\d+\.)/, '').slice(0, 9000);
  sections[n] = { t: t.split('/')[1], x: text, u: `https://en.wikisource.org/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}` };
  await new Promise((res) => setTimeout(res, 1200));
}
const out = {
  gkc: { terms: GKC, sections, source: "Gesenius' Hebrew Grammar, ed. E. Kautzsch, trad. A. E. Cowley (1910), Wikisource — domínio público" },
  rob: { terms: ROB, url: 'https://archive.org/details/grammarofgreekne00robeuoft/page/', source: 'A. T. Robertson, A Grammar of the Greek New Testament in the Light of Historical Research (1914), Internet Archive — domínio público' },
};
fs.writeFileSync(path.join(ROOT, 'public/data/grammar.json'), JSON.stringify(out));
console.log('GKC §§:', Object.keys(sections).length, 'termos hebraicos:', Object.keys(GKC).length, 'termos gregos:', Object.keys(ROB).length);
