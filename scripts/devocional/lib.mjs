// Utilitários do "Estudo do dia": lê os dados do próprio app (public/data e src/data) para montar o material de cada estudo.
// Nada aqui inventa conteúdo: só junta e recorta o que o app já tem, com a referência exata de onde veio.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import ts from "typescript";
import { pathToFileURL } from "node:url";

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const DATA = path.join(ROOT, "public/data");
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(DATA, p), "utf8"));
const tryJson = (p) => {
  try {
    return readJson(p);
  } catch {
    return null;
  }
};

export const BOOKS = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/books.json"), "utf8"));
export const BOOK = Object.fromEntries(BOOKS.map((b) => [b.id, b]));

// ---------------------------------------------------------------- módulos TypeScript do app (contexto e morfologia)
let tsMods;
export async function tsModules() {
  if (tsMods) return tsMods;
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "devocional-"));
  const files = ["src/data/context/types.ts", "src/data/context/at.ts", "src/data/context/nt.ts", "src/data/context/episodes.ts", "src/lib/morph.ts", "src/data/names-pt.ts", "src/data/eras.ts"];
  for (const f of files) {
    let src = fs.readFileSync(path.join(ROOT, f), "utf8");
    const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
    src = js.replace(/from "\.\/(\w+)"/g, 'from "./$1.mjs"');
    fs.writeFileSync(path.join(out, path.basename(f).replace(/\.ts$/, ".mjs")), src);
  }
  const imp = (n) => import(pathToFileURL(path.join(out, n)).href);
  const [at, nt, ep, morph, names, eras] = await Promise.all([imp("at.mjs"), imp("nt.mjs"), imp("episodes.mjs"), imp("morph.mjs"), imp("names-pt.mjs"), imp("eras.mjs")]);
  tsMods = { CONTEXT: { ...at.AT, ...nt.NT }, EPISODES: ep.EPISODES, morph, ptName: names.ptName, eraOf: eras.eraOf };
  return tsMods;
}

// ---------------------------------------------------------------- referências
/** "Isa.7.10-16" -> { book, ch, v1, v2 } */
export function parseRef(ref) {
  const m = ref.match(/^(\w+)\.(\d+)(?:\.(\d+)(?:-(\d+))?)?$/);
  if (!m) throw new Error("ref inválida " + ref);
  const v1 = m[3] ? +m[3] : 1;
  return { book: m[1], ch: +m[2], v1, v2: m[4] ? +m[4] : m[3] ? v1 : BOOK[m[1]].verses[+m[2] - 1] };
}
export function refLabel(ref) {
  const r = parseRef(ref);
  const b = BOOK[r.book];
  const vs = r.v1 === r.v2 ? `${r.v1}` : `${r.v1}-${r.v2}`;
  return `${b.pt} ${r.ch}:${vs}`;
}
export function refHref(ref) {
  const r = parseRef(ref);
  const b = BOOK[r.book];
  return `/estudo/${b.slug}/${r.ch}?v=${r.v1 === r.v2 ? r.v1 : `${r.v1}-${r.v2}`}`;
}
/** refs do OpenBible ("2Ch.26.1-32.33") em rótulo PT */
export function xrefLabel(x) {
  const [a, rest] = x.split("-");
  const [b, c, v] = a.split(".");
  const book = BOOK[b];
  if (!book) return x;
  if (!rest) return `${book.abbr} ${c}:${v}`;
  const p = rest.split(".");
  if (p.length === 1) return `${book.abbr} ${c}:${v}-${p[0]}`;
  if (p.length === 3 && p[0] === b && p[1] === c) return `${book.abbr} ${c}:${v}-${p[2]}`;
  if (p.length === 3 && p[0] === b) return `${book.abbr} ${c}:${v}–${p[1]}:${p[2]}`;
  return `${book.abbr} ${c}:${v}`;
}
/** link do app para uma ref do OpenBible */
export function xrefHref(x) {
  const [a, rest] = x.split("-");
  const [b, c, v] = a.split(".");
  const book = BOOK[b];
  if (!book) return null;
  const p = rest ? rest.split(".") : [];
  const end = p.length === 1 ? p[0] : p.length === 3 && p[0] === b && p[1] === c ? p[2] : null;
  return `/estudo/${book.slug}/${c}?v=${end ? `${v}-${end}` : v}`;
}

// ---------------------------------------------------------------- texto
export function passageText(ref, ver = "blivre") {
  const r = parseRef(ref);
  const ch = tryJson(`text/${ver}/${r.book}/${r.ch}.json`) || [];
  const out = [];
  for (let v = r.v1; v <= r.v2; v++) out.push([v, (ch[v - 1] ?? ch[v] ?? "").trim()]);
  return out;
}
/** O arquivo do capítulo: índice 0 = v1? confere */
export function verseText(book, ch, v, ver = "blivre") {
  const arr = tryJson(`text/${ver}/${book}/${ch}.json`) || [];
  return (arr[v - 1] || "").trim();
}

// ---------------------------------------------------------------- original e léxico
function bucket(key) {
  return `${key[0]}${String(Math.floor(parseInt(key.slice(1, 5), 10) / 100)).padStart(2, "0")}`;
}
export function normStrong(s) {
  const m = s.match(/^([HGA])(\d{1,4})([A-Za-z]?)/);
  if (!m) return s;
  return `${m[1] === "A" ? "H" : m[1]}${m[2].padStart(4, "0")}${m[3].toUpperCase()}`;
}
export function lex(strong) {
  const key = normStrong(strong);
  const d = tryJson(`lex/${bucket(key)}.json`) || {};
  let k = d[key] ? key : Object.keys(d).find((x) => x.startsWith(key.slice(0, 5)));
  if (!k) return null;
  const pt = (tryJson(`lex-pt/${bucket(k)}.json`) || {})[k] || null;
  const occ = (tryJson(`occ/${bucket(k)}.json`) || {})[k] || [];
  return { key: k, entry: d[k], pt, occ };
}
export function origWords(book, ch, v) {
  const o = tryJson(`orig/${book}/${ch}.json`);
  if (!o) return { lang: null, words: [] };
  return { lang: o.lang, words: o.v[String(v)] || [] };
}
/** strongs principais de uma palavra ("H9009/{H5959}" -> H5959) */
export function mainStrong(w, lang) {
  const s = lang === "he" ? w[3] : w[3];
  const m = s && s.match(/\{([HG]\d+[A-Za-z]?)\}/);
  return m ? m[1] : (s || "").split("/").pop();
}

// ---------------------------------------------------------------- referências cruzadas, confissões, cronologia
export function xrefs(book, ch, v) {
  const x = tryJson(`xref/${book}.json`) || {};
  return x[`${ch}:${v}`] || [];
}
export function confIdx(book, ch, v) {
  const c = tryJson(`conf/idx/${book}.json`) || {};
  return c[`${ch}:${v}`] || [];
}
const confDocs = new Map();
export function confDoc(id) {
  if (!confDocs.has(id)) confDocs.set(id, tryJson(`conf/doc/${id}.json`));
  return confDocs.get(id);
}
export function confMeta() {
  return readJson("conf/docs.json");
}
export function chMeta(book, ch) {
  return (tryJson(`meta/ch/${book}.json`) || {})[String(ch)] || null;
}
let events, places, people;
export function eventsById(ids) {
  events ??= readJson("meta/events.json");
  return ids.map((id) => events.find((e) => e.id === id)).filter(Boolean);
}
export function placesById(ids) {
  places ??= readJson("meta/places.json");
  return ids.map((id) => places.find((p) => p.id === id)).filter(Boolean);
}
export function peopleById(ids) {
  people ??= readJson("meta/people.json");
  return ids.map((id) => people.find((p) => p.id === id)).filter(Boolean);
}
export function placeDict() {
  return tryJson("meta/places-dict.json") || {};
}
export function peopleDict() {
  return tryJson("meta/people-dict.json") || {};
}

// ---------------------------------------------------------------- comentários (Free Use Bible API, domínio público)
export const COMMENTARIES = {
  "john-calvin": { nome: "João Calvino", obra: "Comentários (trad. Calvin Translation Society, 1844–1856)" },
  "matthew-henry": { nome: "Matthew Henry", obra: "Commentary on the Whole Bible (1706–1721)" },
  "john-gill": { nome: "John Gill", obra: "Exposition of the Old and New Testaments (1746–1763)" },
  "keil-delitzsch": { nome: "Keil & Delitzsch", obra: "Biblical Commentary on the Old Testament (1857–1878)" },
  geneva: { nome: "Bíblia de Genebra", obra: "notas da Geneva Bible (1599)" },
  "jamieson-fausset-brown": { nome: "Jamieson, Fausset & Brown", obra: "Commentary Critical and Explanatory (1871)" },
};
const CACHE = path.join(ROOT, ".cache/comm");
export async function commentary(id, book, ch) {
  const usfm = BOOK[book].usfm;
  const f = path.join(CACHE, id, book, `${ch}.json`);
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, "utf8"));
  const local = path.join(DATA, "comm", id, book, `${ch}.json`);
  if (fs.existsSync(local)) return JSON.parse(fs.readFileSync(local, "utf8"));
  const r = await fetch(`https://bible.helloao.org/api/c/${id}/${usfm}/${ch}.json`);
  if (!r.ok) return null;
  const j = (await r.json()).chapter;
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify(j));
  return j;
}
export function commentaryVerse(chap, v) {
  if (!chap) return "";
  const parts = chap.content.filter((c) => c.type === "verse" && c.number === v).flatMap((c) => c.content);
  return parts
    .map((p) => (typeof p === "string" ? p : p.text || ""))
    .join("\n")
    .replace(/\s+\n/g, "\n")
    .trim();
}
