import booksData from "../data/books.json";

export type Book = {
  id: string; // código STEP (Gen, Exo, ..., Jhn)
  n: number;
  osis: string;
  usfm: string;
  ebible: string;
  pt: string;
  abbr: string;
  slug: string;
  en: string;
  aliases: string[];
  testament: "AT" | "NT";
  chapters: number;
  verses: number[];
};

export const BOOKS = booksData as Book[];
export const BOOK_BY_ID: Record<string, Book> = Object.fromEntries(BOOKS.map((b) => [b.id, b]));
export const BOOK_BY_SLUG: Record<string, Book> = Object.fromEntries(BOOKS.map((b) => [b.slug, b]));
export const BOOK_BY_USFM: Record<string, Book> = Object.fromEntries(BOOKS.map((b) => [b.usfm, b]));
export const BOOK_BY_OSIS: Record<string, Book> = Object.fromEntries(BOOKS.map((b) => [b.osis, b]));

export function norm(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[.\s]+/g, "")
    .replace(/^i{3}(?=[a-z])/, "3")
    .replace(/^ii(?=[a-z])/, "2")
    .replace(/^i(?=[a-z])/, "1")
    .replace(/^(primeira|primeiro|first)/, "1")
    .replace(/^(segunda|segundo|second)/, "2")
    .replace(/^(terceira|terceiro|third)/, "3");
}

// Tabela de nomes -> livro. Prioridade ao português (ex.: "Jo" = João, "Jn" = Jonas).
const NAME_INDEX: Map<string, Book> = (() => {
  const m = new Map<string, Book>();
  const add = (k: string, b: Book, force = false) => {
    const key = norm(k);
    if (!key) return;
    if (force || !m.has(key)) m.set(key, b);
  };
  // 1º: nomes e abreviações em português (força)
  for (const b of BOOKS) {
    add(b.pt, b, true);
    add(b.abbr, b, true);
    add(b.slug, b, true);
  }
  // casos específicos do português que precisam vencer
  // "Jo" = João (abreviação brasileira); "Jó" (com acento) é tratado antes da normalização, em findBook
  add("Jo", BOOK_BY_ID["Jhn"], true);
  add("Jn", BOOK_BY_ID["Jon"], true);
  // 2º: aliases e inglês
  for (const b of BOOKS) {
    for (const a of b.aliases) add(a, b);
    add(b.en, b);
    add(b.osis, b);
    add(b.id, b);
    add(b.usfm, b);
  }
  return m;
})();

// formas cujo acento distingue o livro (a normalização remove acentos): "Jó" ≠ "Jo"
const ACCENTED: Record<string, string> = { "jó": "Job", "jô": "Job" };

export function findBook(q: string): Book | null {
  const raw = q.normalize("NFC").toLowerCase().replace(/[.\s]+/g, "");
  if (ACCENTED[raw]) return BOOK_BY_ID[ACCENTED[raw]];
  const key = norm(q);
  if (!key) return null;
  const exact = NAME_INDEX.get(key);
  if (exact) return exact;
  // prefixo único (ex.: "Gene", "Apoc", "Filip")
  const cands = new Set<Book>();
  for (const [k, b] of NAME_INDEX) if (k.startsWith(key) && key.length >= 2) cands.add(b);
  if (cands.size === 1) return [...cands][0];
  if (cands.size > 1) {
    // preferir o livro cujo nome PT começa com a chave
    const pt = [...cands].filter((b) => norm(b.pt).startsWith(key));
    if (pt.length >= 1) return pt.sort((a, b) => a.n - b.n)[0];
    return [...cands].sort((a, b) => a.n - b.n)[0];
  }
  return null;
}

export type Passage = {
  book: Book;
  chapter: number;
  vStart?: number;
  vEnd?: number;
};

export type ParseResult = { ok: true; passage: Passage } | { ok: false; error: string };

/** Interpreta "João 3:16", "Rm 8:28-30", "Gn 22", "1 Co 13.4-7", "John 3 16", "Sl 23" */
export function parseReference(input: string): ParseResult {
  const s = input.trim().replace(/[–—]/g, "-").replace(/\s+/g, " ");
  if (!s) return { ok: false, error: "Digite uma passagem, ex.: João 3:16" };
  const m = s.match(/^((?:[1-3]|i{1,3})\s*[^\d\s:.,]+(?:\s+[^\d\s:.,]+)*|[^\d\s:.,]+(?:\s+[^\d\s:.,]+)*)\.?\s*(\d+)?(?:\s*[:.,\s]\s*(\d+)(?:\s*-\s*(\d+))?)?\s*$/i);
  if (!m) return { ok: false, error: `Não entendi "${input}". Tente "Rm 8:28-30" ou "Gn 22".` };
  const book = findBook(m[1]);
  if (!book) return { ok: false, error: `Livro não reconhecido: "${m[1]}"` };
  let chapter = m[2] ? parseInt(m[2], 10) : 1;
  // livros de um capítulo (Ob, Fm, 2Jo, 3Jo, Jd): "Jd 3" = Judas 1:3
  if (book.chapters === 1 && chapter > 1 && !m[3]) {
    m[3] = String(chapter);
    chapter = 1;
  }
  if (chapter < 1 || chapter > book.chapters)
    return { ok: false, error: `${book.pt} tem ${book.chapters} capítulo${book.chapters > 1 ? "s" : ""}.` };
  const maxV = book.verses[chapter - 1];
  let vStart = m[3] ? parseInt(m[3], 10) : undefined;
  let vEnd = m[4] ? parseInt(m[4], 10) : vStart;
  // livros de um capítulo: "Judas 3" = versículo 3
  if (book.chapters === 1 && m[2] && !m[3] && parseInt(m[2], 10) > 1) {
    vStart = parseInt(m[2], 10);
    vEnd = vStart;
    return { ok: true, passage: { book, chapter: 1, vStart, vEnd } };
  }
  if (vStart !== undefined) {
    if (vStart < 1 || vStart > maxV) return { ok: false, error: `${book.pt} ${chapter} tem ${maxV} versículos.` };
    vEnd = Math.min(Math.max(vEnd ?? vStart, vStart), maxV);
  }
  return { ok: true, passage: { book, chapter, vStart, vEnd } };
}

export function formatPassage(p: Passage, short = false) {
  const name = short ? p.book.abbr : p.book.pt;
  if (!p.vStart) return `${name} ${p.chapter}`;
  if (!p.vEnd || p.vEnd === p.vStart) return `${name} ${p.chapter}:${p.vStart}`;
  return `${name} ${p.chapter}:${p.vStart}-${p.vEnd}`;
}

export function passageHref(p: Passage) {
  const base = `/estudo/${p.book.slug}/${p.chapter}`;
  if (!p.vStart) return base;
  return `${base}?v=${p.vStart}${p.vEnd && p.vEnd !== p.vStart ? `-${p.vEnd}` : ""}`;
}

/** Converte "Rom.5.8", "1Jn.4.9-10", "Gen.1.1-2.3" (códigos STEP) em Passage */
export function parseStepRef(ref: string): Passage | null {
  const m = ref.match(/^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)(?:-(?:(\d+)\.)?(\d+))?$/);
  if (!m) return null;
  const book = BOOK_BY_ID[m[1]] || BOOK_BY_OSIS[m[1]];
  if (!book) return null;
  const chapter = +m[2];
  const vStart = +m[3];
  const vEnd = m[4] ? (+m[4] === chapter ? +m[5] : vStart) : m[5] ? +m[5] : vStart;
  return { book, chapter, vStart, vEnd: Math.max(vEnd, vStart) };
}

/** "Ps.19.1-Ps.19.3" (OSIS) -> rótulo PT */
export function osisToLabel(ref: string): { label: string; passage: Passage | null } {
  const [a, z] = ref.split("-");
  const ma = a.match(/^([1-3]?[A-Za-z]+)\.(\d+)(?:\.(\d+))?$/);
  if (!ma) return { label: ref, passage: null };
  const book = BOOK_BY_OSIS[ma[1]] || BOOK_BY_ID[ma[1]];
  if (!book) return { label: ref, passage: null };
  const chapter = +ma[2];
  const v1 = ma[3] ? +ma[3] : undefined;
  let label = `${book.abbr} ${chapter}${v1 ? ":" + v1 : ""}`;
  let vEnd = v1;
  if (z) {
    const mz = z.match(/^(?:[1-3]?[A-Za-z]+\.)?(\d+)(?:\.(\d+))?$/);
    if (mz) {
      if (mz[2] && +mz[1] !== chapter) label += `–${mz[1]}:${mz[2]}`;
      else {
        vEnd = mz[2] ? +mz[2] : +mz[1];
        label += `-${vEnd}`;
      }
    }
  }
  return { label, passage: { book, chapter, vStart: v1, vEnd } };
}

export function stepRefLabel(ref: string) {
  const p = parseStepRef(ref);
  if (!p) return ref;
  if (ref.includes("-") && ref.split("-")[1].includes(".")) {
    const [, rest] = ref.split("-");
    return `${p.book.abbr} ${p.chapter}:${p.vStart}–${rest.replace(".", ":")}`;
  }
  return formatPassage(p, true);
}

export function prevChapter(book: Book, chapter: number): Passage | null {
  if (chapter > 1) return { book, chapter: chapter - 1 };
  const prev = BOOKS[book.n - 2];
  return prev ? { book: prev, chapter: prev.chapters } : null;
}
export function nextChapter(book: Book, chapter: number): Passage | null {
  if (chapter < book.chapters) return { book, chapter: chapter + 1 };
  const next = BOOKS[book.n];
  return next ? { book: next, chapter: 1 } : null;
}
