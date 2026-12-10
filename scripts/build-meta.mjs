// Pessoas, lugares e eventos (Theographic Bible Metadata, CC BY-SA 4.0; dicionário de Easton, domínio público).
// Saída: public/data/meta/{places,people,events}.json, dicionários e índices por capítulo.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const T = path.join(ROOT, '.cache/raw/theo');
const OUT = path.join(ROOT, 'public/data/meta');
const books = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/books.json'), 'utf8'));
const byOsis = Object.fromEntries(books.map((b) => [b.osis, b]));
const load = (f) => JSON.parse(fs.readFileSync(path.join(T, f), 'utf8'));
const write = (f, d) => {
  fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true });
  fs.writeFileSync(path.join(OUT, f), JSON.stringify(d));
};

const verseRef = {};
const chYears = {}; // livro -> cap -> [min, max] (anos da cronologia de Ussher usada pelo Theographic)
for (const v of load('verses.json')) {
  const [b, c, n] = (v.fields.osisRef || '').split('.');
  if (!byOsis[b]) continue;
  verseRef[v.id] = `${byOsis[b].id}.${c}.${n}`;
  const y = v.fields.yearNum;
  if (typeof y === 'number') {
    const r = ((chYears[byOsis[b].id] ??= {})[c] ??= [y, y]);
    r[0] = Math.min(r[0], y); r[1] = Math.max(r[1], y);
  }
}
const refs = (ids) => [...new Set((ids || []).map((i) => verseRef[i]).filter(Boolean))];
const num = (s) => (s === undefined || s === null || s === '' ? undefined : Number(s));
const cleanDict = (arr) => (Array.isArray(arr) ? arr.join('\n\n') : arr || '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/ /g, ' ').trim();

// ---------------------------------------------------------------- lugares
const placesRaw = load('places.json');
const placeSlug = {};
for (const p of placesRaw) placeSlug[p.id] = p.fields.slug;
const places = [];
const placeDict = {};
for (const p of placesRaw) {
  const f = p.fields;
  const lat = num(f.openBibleLat ?? f.latitude);
  const lon = num(f.openBibleLong ?? f.longitude);
  const vs = refs(f.verses);
  places.push({
    id: f.slug, n: f.displayTitle || f.kjvName, k: f.kjvName, t: f.featureType || '', st: f.featureSubType || '',
    lat: Number.isFinite(lat) ? +lat.toFixed(4) : null, lon: Number.isFinite(lon) ? +lon.toFixed(4) : null,
    pr: f.precision || '', c: f.comment || '', v: vs, also: f.otherNames || undefined,
  });
  const d = cleanDict(f.dictText || f.dictionaryText);
  if (d) placeDict[f.slug] = d;
}
write('places.json', places);
write('places-dict.json', placeDict);

// ---------------------------------------------------------------- pessoas
const peopleRaw = load('people.json');
const personSlug = {};
for (const p of peopleRaw) personSlug[p.id] = p.fields.slug;
const ids = (arr) => (arr || []).map((i) => personSlug[i]).filter(Boolean);
const people = [];
const peopleDict = {};
for (const p of peopleRaw) {
  const f = p.fields;
  people.push({
    id: f.slug, n: f.displayTitle || f.name, g: f.gender === 'Female' ? 'F' : f.gender === 'Male' ? 'M' : '',
    by: num(f.birthYear), dy: num(f.deathYear), y0: num(f.minYear), y1: num(f.maxYear),
    f: ids(f.father), m: ids(f.mother), ch: ids(f.children), sb: ids(f.siblings), pt: ids(f.partners),
    hs: ids([...(f.halfSiblingsSameFather || []), ...(f.halfSiblingsSameMother || [])]),
    bp: (f.birthPlace || []).map((i) => placeSlug[i]).filter(Boolean), dp: (f.deathPlace || []).map((i) => placeSlug[i]).filter(Boolean),
    also: f.alsoCalled || undefined, v: refs(f.verses), w: f.chaptersWritten ? f.chaptersWritten.length : undefined,
  });
  const d = cleanDict(f.dictText || f.dictionaryText);
  if (d) peopleDict[f.slug] = d;
}
write('people.json', people);
write('people-dict.json', peopleDict);

// ---------------------------------------------------------------- eventos
const evRaw = load('events.json');
const evId = {};
for (const e of evRaw) evId[e.id] = e.fields.eventID;
const events = evRaw
  .map((e) => {
    const f = e.fields;
    return {
      id: f.eventID, t: f.title, y: num(f.startDate), d: f.duration || '', s: f.sortKey,
      v: refs(f.verses), loc: (f.locations || []).map((i) => placeSlug[i]).filter(Boolean), p: ids(f.participants),
      of: (f.partOf || []).map((i) => evId[i]).filter(Boolean), n: f.notes || undefined,
    };
  })
  .sort((a, b) => a.s - b.s);
write('events.json', events);

// ---------------------------------------------------------------- índices por capítulo
const chIdx = {}; // book -> ch -> {pl:[], pe:[], ev:[]}
const add = (ref, kind, id) => {
  const [b, c] = ref.split('.');
  const x = ((chIdx[b] ??= {})[c] ??= { pl: [], pe: [], ev: [] });
  if (!x[kind].includes(id)) x[kind].push(id);
};
for (const p of places) for (const r of p.v) add(r, 'pl', p.id);
for (const p of people) for (const r of p.v) add(r, 'pe', p.id);
for (const e of events) for (const r of e.v) add(r, 'ev', e.id);
for (const [b, ys] of Object.entries(chYears)) for (const [c, y] of Object.entries(ys)) (((chIdx[b] ??= {})[c] ??= { pl: [], pe: [], ev: [] }).y = y);
for (const [b, chs] of Object.entries(chIdx)) write(`ch/${b}.json`, chs);
console.log('meta:', places.length, 'lugares,', people.length, 'pessoas,', events.length, 'eventos');
