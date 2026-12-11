"use client";
// Acesso aos dados estáticos em /public/data (gerados por scripts/build-data.mjs).
import { BOOK_BY_ID } from "./books";

const cache = new Map<string, Promise<unknown>>();

export function fetchJson<T>(url: string): Promise<T> {
  let p = cache.get(url);
  if (!p) {
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      return r.json();
    });
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return p as Promise<T>;
}

export type VersionKey = "blivre" | "bpm" | "onbv" | "blt" | "tft" | "kjv" | "bsb" | "rv";
export const VERSIONS: { key: VersionKey; name: string; short: string; lang: string }[] = [
  { key: "blivre", name: "Bíblia Livre (2018, atualizada da Almeida de 1819; CC BY 3.0 BR)", short: "BLIVRE", lang: "pt" },
  { key: "bpm", name: "Bíblia Portuguesa Mundial", short: "BPM", lang: "pt" },
  { key: "kjv", name: "King James Version (1769)", short: "KJV", lang: "en" },
];

/** glosas do original traduzidas para o português (só depois que o script gerou os arquivos) */
let origPtReady: Promise<boolean> | null = null;
export async function getOrigPt(book: string, ch: number): Promise<Record<string, string[]> | null> {
  origPtReady ??= fetch("/data/orig-pt/_meta.json").then((r) => r.ok).catch(() => false);
  if (!(await origPtReady)) return null;
  return fetchJson<{ v: Record<string, string[]> }>(`/data/orig-pt/${book}/${ch}.json`).then((d) => d.v).catch(() => null);
}

export const getText = (ver: VersionKey, book: string) => fetchJson<string[][]>(`/data/text/${ver}/${book}.json`);
/** só um capítulo (arquivo pequeno) */
export const getChapterText = (ver: VersionKey, book: string, ch: number) => fetchJson<string[]>(`/data/text/${ver}/${book}/${ch}.json`);

// palavra hebraica: [heb, translit, gloss, dstrongs, morph, type?, variant?]
// palavra grega:   [greek, translit, gloss, dstrong, morph, lemma, espanhol, type, editions?, variant?, notes?]
export type OrigChapter = { lang: "he" | "gr"; v: Record<string, string[][]> };
export const getOrig = (book: string, ch: number) => fetchJson<OrigChapter>(`/data/orig/${book}/${ch}.json`);

export type LexEntry = {
  l: string; // lema
  t: string; // transliteração
  m: string; // classe resumida (H:V, G:N-M ...)
  g: string; // glosa (inglês, Tyndale/STEPBible)
  d?: string; // definição (Abbott-Smith para grego)
  r?: string; // relação (ex.: "a Name of H3068G")
  s?: { lemma: string; xlit: string; pron: string; def: string; kjv: string; der: string }; // Strong (domínio público)
  n: number; // nº de ocorrências
  sr?: [string, number][]; // campo semântico: como a palavra é traduzida no contexto (glosas normalizadas)
  dod?: [string, string]; // Dodson (grego, CC0): breve e longa
  bdb?: string; // Brown-Driver-Briggs (hebraico, 1906)
  twot?: string; // nº do Theological Wordbook of the OT
  fam?: { root: FamWord & { r?: string }; m: FamWord[] }; // família da raiz (OSHB)
  par?: string[]; // étimos segundo Strong
  kid?: string[]; // palavras derivadas segundo Strong
  pt?: LexPt; // tradução automática para o português (scripts/translate-lexicon.mjs)
};
export type LexPt = { g?: string; def?: string; der?: string; dod?: [string, string]; d?: string; bdb?: string };
export type FamWord = { w: string; x: string; def: string; pos: string; s: string };

function bucket(strong: string) {
  const L = strong[0];
  const num = parseInt(strong.slice(1, 5), 10);
  return `${L}${String(Math.floor(num / 100)).padStart(2, "0")}`;
}

/** normaliza "H1254A" / "G25" / "G0025" -> chave dStrong de 4 dígitos */
export function normStrong(s: string) {
  const m = s.match(/^([HGA])(\d{1,4})([A-Za-z]?)/);
  if (!m) return s;
  const L = m[1] === "A" ? "H" : m[1];
  return `${L}${m[2].padStart(4, "0")}${m[3].toUpperCase()}`;
}

export async function getLex(strong: string): Promise<{ key: string; entry: LexEntry } | null> {
  const r = await getLexRaw(strong);
  if (!r) return r;
  // só busca a tradução se o balde já foi traduzido (evita 404 enquanto o script não rodou)
  const avail = await fetchJson<string[]>(`/data/lex-pt.json`).catch(() => [] as string[]);
  if (!avail.includes(bucket(r.key))) return r;
  const pt = await fetchJson<Record<string, LexPt>>(`/data/lex-pt/${bucket(r.key)}.json`).catch(() => ({}) as Record<string, LexPt>);
  return pt[r.key] ? { key: r.key, entry: { ...r.entry, pt: pt[r.key] } } : r;
}

async function getLexRaw(strong: string): Promise<{ key: string; entry: LexEntry } | null> {
  const key = normStrong(strong);
  const data = await fetchJson<Record<string, LexEntry>>(`/data/lex/${bucket(key)}.json`).catch(() => ({} as Record<string, LexEntry>));
  if (data[key]) return { key, entry: data[key] };
  // tenta sem a letra de desambiguação / com variantes
  const base = key.slice(0, 5);
  for (const k of [base, base + "A", base + "G", base + "H"]) if (data[k]) return { key: k, entry: data[k] };
  const any = Object.keys(data).find((k) => k.startsWith(base));
  return any ? { key: any, entry: data[any] } : null;
}

export async function getOcc(strong: string): Promise<string[]> {
  const key = normStrong(strong);
  const data = await fetchJson<Record<string, string[]>>(`/data/occ/${bucket(key)}.json`).catch(() => ({} as Record<string, string[]>));
  return data[key] || [];
}

/** todos os dStrongs que compartilham o mesmo número Strong (ex.: H1254A e H1254B) */
export async function getLexFamily(strong: string): Promise<[string, LexEntry][]> {
  const key = normStrong(strong);
  const data = await fetchJson<Record<string, LexEntry>>(`/data/lex/${bucket(key)}.json`).catch(() => ({} as Record<string, LexEntry>));
  return Object.entries(data).filter(([k]) => k.slice(0, 5) === key.slice(0, 5));
}

export const getXrefs = (book: string) => fetchJson<Record<string, [string, number][]>>(`/data/xref/${book}.json`).catch(() => ({}) as Record<string, [string, number][]>);

export type ConfDocMeta = { id: string; title: string; abbr: string; year: number; tradition: string; en: string; n: number; format: string };
export type ConfSection = {
  k: string; label: string; title?: string; q?: string; a?: string; text?: string; proofsText?: string;
  proofs?: { id: number; refs: string[] }[];
};
export type ConfDoc = ConfDocMeta & { authors?: string[]; source?: string; attribution?: string; proofsSource?: string; sections: ConfSection[] };

export const getConfDocs = () => fetchJson<ConfDocMeta[]>(`/data/conf/docs.json`);
export const getConfDoc = (id: string) => fetchJson<ConfDoc>(`/data/conf/doc/${id}.json`);
export const getConfIdx = (book: string) => fetchJson<Record<string, [string, string][]>>(`/data/conf/idx/${book}.json`).catch(() => ({}) as Record<string, [string, string][]>);

// ---------------------------------------------------------------- comentários
export type CommentaryChapter = {
  number: number;
  introduction?: string;
  content: { type: string; number: number; content: (string | { text?: string })[] }[];
};

// A cópia local (public/data/comm) só existe em desenvolvimento: o deploy da Cloudflare a exclui (public/.assetsignore),
// então em produção vamos direto à API, sem a requisição 404.
const LOCAL_COMM = process.env.NODE_ENV !== "production";

/** Busca o comentário local (npm run data:commentaries, só em desenvolvimento) e, se ausente, na Free Use Bible API (domínio público). */
export async function getCommentary(id: string, bookId: string, ch: number): Promise<CommentaryChapter | null> {
  const usfm = BOOK_BY_ID[bookId]?.usfm;
  if (!usfm) return null;
  try {
    if (!LOCAL_COMM) throw new Error("sem cópia local");
    return await fetchJson<CommentaryChapter>(`/data/comm/${id}/${bookId}/${ch}.json`);
  } catch {
    try {
      const d = await fetchJson<{ chapter: CommentaryChapter }>(`https://bible.helloao.org/api/c/${id}/${usfm}/${ch}.json`);
      return d.chapter;
    } catch {
      return null;
    }
  }
}

// ---------------------------------------------------------------- Septuaginta (Brenton)
export type LxxBook = { g: string[][]; e: string[][]; map: Record<string, string> };
/** LXX alinhada à versificação KJV/Almeida: g[cap-1][versículo] (índice 0 = título do salmo) */
export const getLxx = (book: string) => fetchJson<LxxBook>(`/data/lxx/${book}.json`);
/** LXX na numeração própria: { "25": [[v, grego, inglês], ...] } */
export const getLxxNative = (book: string) => fetchJson<Record<string, [number, string, string][]>>(`/data/lxx/nativo/${book}.json`);

// ---------------------------------------------------------------- pessoas, lugares, eventos (Theographic)
export type Place = { id: string; n: string; k: string; t: string; st: string; lat: number | null; lon: number | null; pr: string; c: string; v: string[]; also?: string };
export type Person = {
  id: string; n: string; g: "M" | "F" | ""; by?: number; dy?: number; y0?: number; y1?: number;
  f: string[]; m: string[]; ch: string[]; sb: string[]; pt: string[]; hs: string[]; bp: string[]; dp: string[]; also?: string; v: string[]; w?: number;
};
export type BibEvent = { id: number; t: string; y?: number; d: string; s: number; v: string[]; loc: string[]; p: string[]; of: number[]; n?: string };
export type ChMeta = Record<string, { pl: string[]; pe: string[]; ev: number[]; y?: [number, number] }>;

export const getPlaces = () => fetchJson<Place[]>(`/data/meta/places.json`);
export const getPeople = () => fetchJson<Person[]>(`/data/meta/people.json`);
export const getEvents = () => fetchJson<BibEvent[]>(`/data/meta/events.json`);
export const getPlaceDict = () => fetchJson<Record<string, string>>(`/data/meta/places-dict.json`);
export const getPeopleDict = () => fetchJson<Record<string, string>>(`/data/meta/people-dict.json`);
export const getChMeta = (book: string) => fetchJson<ChMeta>(`/data/meta/ch/${book}.json`).catch(() => ({}) as ChMeta);

/** anos negativos = a.C. */
export function fmtYear(y?: number) {
  if (y === undefined || y === null || Number.isNaN(y)) return "";
  return y < 0 ? `${-y} a.C.` : `${y} d.C.`;
}

// ---------------------------------------------------------------- biblioteca reformada
export type LibWork = { id: string; src: string; author: string; life: string; title: string; en: string; year: number; trad: string; n: number; cites: number; url: string };
export type LibSection = { t: string; p: string[] };
export const getLibWorks = () => fetchJson<LibWork[]>(`/data/lib/works.json`);
export const getLibToc = (w: string) => fetchJson<string[]>(`/data/lib/${w}/toc.json`);
export const getLibSection = (w: string, s: number) => fetchJson<LibSection>(`/data/lib/${w}/${s}.json`);
export const getLibIdx = (book: string) => fetchJson<Record<string, [number, number][]>>(`/data/lib/idx/${book}.json`).catch(() => ({}) as Record<string, [number, number][]>);
export type TodPsalm = { intro: string; exp: Record<string, string>; notes: Record<string, string[]>; hints: Record<string, string[]> };
export const getTod = (ps: number) => fetchJson<TodPsalm>(`/data/tod/${ps}.json`);
