// Mesmos dados e mesma API do site: JSON públicos em https://soloestudando.com/data/... e rotas /api/...
import { BOOK_BY_ID } from "./books";

export const SITE = "https://soloestudando.com";

const cache = new Map<string, Promise<unknown>>();

/** JSON estático do site (cache só na memória enquanto o app está aberto). Não usar para /api/. */
export function fetchJson<T>(path: string): Promise<T> {
  const url = path.startsWith("http") ? path : `${SITE}${path}`;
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

// ---------------------------------------------------------------- texto bíblico
/** versões abertas (arquivos estáticos do site). A ESV fica desligada no app. */
export type FreeVersion = "blivre" | "bpm" | "kjv";
export type ApiBibleVersion = "ara" | "naa" | "arc" | "ntlh" | "tb" | "nvt";
export type ReadVersion = FreeVersion | ApiBibleVersion;

export const VERSIONS: { id: ReadVersion; label: string; short: string; api?: boolean }[] = [
  { id: "blivre", label: "Bíblia Livre", short: "BLIVRE" },
  { id: "bpm", label: "Bíblia Portuguesa Mundial", short: "BPM" },
  { id: "kjv", label: "King James Version (1769)", short: "KJV" },
  { id: "ara", label: "Almeida Revista e Atualizada · API.Bible", short: "ARA", api: true },
  { id: "naa", label: "Nova Almeida Atualizada · API.Bible", short: "NAA", api: true },
  { id: "arc", label: "Almeida Revista e Corrigida · API.Bible", short: "ARC", api: true },
  { id: "ntlh", label: "Nova Tradução na Linguagem de Hoje · API.Bible", short: "NTLH", api: true },
  { id: "tb", label: "Tradução Brasileira · API.Bible", short: "TB", api: true },
  { id: "nvt", label: "Nova Versão Transformadora · API.Bible", short: "NVT", api: true },
];

/** crédito e licença de cada texto (iguais aos do site, src/lib/i18n.ts) */
export const VERSION_CREDIT: Record<string, string> = {
  blivre: "Bíblia Livre © 2018 Diego Santos, Mario Sérgio e Marco Teles, CC BY 3.0 BR (atualizada a partir da Almeida de 1819) · eBible.org",
  bpm: "Bíblia Portuguesa Mundial · domínio público · eBible.org",
  kjv: "King James Version (1769) · domínio público · eBible.org",
};
export const ORIGINAL_CREDIT =
  "Original: hebraico TAHOT (Códice de Leningrado/OSHB) e grego TAGNT (NA27/28 + Textus Receptus) — Tyndale House/STEPBible, CC BY 4.0";

export const getChapterText = (v: FreeVersion, book: string, ch: number) => fetchJson<string[]>(`/data/text/${v}/${book}/${ch}.json`);
export const getBookText = (v: FreeVersion, book: string) => fetchJson<string[][]>(`/data/text/${v}/${book}.json`);

/** versões da API.Bible liberadas pela chave do servidor (sem cache) */
export async function apiBibleVersions(): Promise<string[]> {
  try {
    const r = await fetch(`${SITE}/api/apibible?probe=1`, { headers: { "Cache-Control": "no-store" } });
    const j = (await r.json()) as { enabled: boolean; versions: string[] };
    return j.enabled ? j.versions : [];
  } catch {
    return [];
  }
}

/**
 * API.Bible: um capítulo por pedido, sem cache (no-store; o texto fica só na memória da tela aberta),
 * leitura registrada no FUMS e copyright exibido. Nunca é enviado ao Knox.
 */
export async function getApiBibleChapter(v: ApiBibleVersion, book: string, ch: number) {
  const r = await fetch(`${SITE}/api/apibible?v=${v}&book=${book}&ch=${ch}`, { headers: { "Cache-Control": "no-store" } });
  if (!r.ok) throw new Error(String(r.status));
  const j = (await r.json()) as { verses: string[]; copyright: string; fumsToken: string };
  if (j.fumsToken) trackFums(j.fumsToken);
  return j;
}

let deviceId: string | null = null;
const sessionId = Math.random().toString(36).slice(2) + Date.now().toString(36);
async function trackFums(token: string) {
  try {
    if (!deviceId) {
      const AS = (await import("@react-native-async-storage/async-storage")).default;
      deviceId = (await AS.getItem("se-device-id")) || Math.random().toString(36).slice(2) + Date.now().toString(36);
      await AS.setItem("se-device-id", deviceId);
    }
    // FUMS v3 para apps sem o script web: https://fums.api.bible/f3?t=&dId=&sId=
    await fetch(`https://fums.api.bible/f3?t=${encodeURIComponent(token)}&dId=${deviceId}&sId=${sessionId}`);
  } catch {}
}

// ---------------------------------------------------------------- original e léxico
export type OrigChapter = { lang: "he" | "gr"; v: Record<string, string[][]> };
export const getOrig = (book: string, ch: number) => fetchJson<OrigChapter>(`/data/orig/${book}/${ch}.json`);

let origPtReady: Promise<boolean> | null = null;
/** glosas do original em português (tradução automática), quando já geradas no site */
export async function getOrigPt(book: string, ch: number): Promise<Record<string, string[]> | null> {
  origPtReady ??= fetch(`${SITE}/data/orig-pt/_meta.json`).then((r) => r.ok).catch(() => false);
  if (!(await origPtReady)) return null;
  return fetchJson<{ v: Record<string, string[]> }>(`/data/orig-pt/${book}/${ch}.json`).then((d) => d.v).catch(() => null);
}

export type LexEntry = {
  l: string; t: string; m: string; g: string; d?: string; n: number;
  s?: { lemma: string; xlit: string; pron: string; def: string; kjv: string; der: string };
  dod?: [string, string]; bdb?: string; sr?: [string, number][];
  pt?: { g?: string; def?: string; der?: string; dod?: [string, string]; d?: string; bdb?: string };
};

function bucket(strong: string) {
  return `${strong[0]}${String(Math.floor(parseInt(strong.slice(1, 5), 10) / 100)).padStart(2, "0")}`;
}
export function normStrong(s: string) {
  const m = s.match(/^([HGA])(\d{1,4})([A-Za-z]?)/);
  if (!m) return s;
  return `${m[1] === "A" ? "H" : m[1]}${m[2].padStart(4, "0")}${m[3].toUpperCase()}`;
}
export async function getLex(strong: string): Promise<{ key: string; entry: LexEntry } | null> {
  const key = normStrong(strong);
  const data = await fetchJson<Record<string, LexEntry>>(`/data/lex/${bucket(key)}.json`).catch(() => ({}) as Record<string, LexEntry>);
  let k: string | undefined = data[key] ? key : undefined;
  if (!k) {
    const base = key.slice(0, 5);
    k = [base, base + "A", base + "G", base + "H"].find((x) => data[x]) || Object.keys(data).find((x) => x.startsWith(base));
  }
  if (!k) return null;
  const entry = data[k];
  const avail = await fetchJson<string[]>(`/data/lex-pt.json`).catch(() => [] as string[]);
  if (avail.includes(bucket(k))) {
    const pt = await fetchJson<Record<string, LexEntry["pt"]>>(`/data/lex-pt/${bucket(k)}.json`).catch(() => ({}) as Record<string, LexEntry["pt"]>);
    if (pt[k]) return { key: k, entry: { ...entry, pt: pt[k] } };
  }
  return { key: k, entry };
}

// ---------------------------------------------------------------- confissões, comentários, referências
export type ConfSection = { k: string; label: string; title?: string; q?: string; a?: string; text?: string };
export type ConfDoc = { id: string; title: string; abbr: string; year: number; sections: ConfSection[] };
export const getConfDoc = (id: string) => fetchJson<ConfDoc>(`/data/conf/doc/${id}.json`);
export const getConfIdx = (book: string) => fetchJson<Record<string, [string, string][]>>(`/data/conf/idx/${book}.json`).catch(() => ({}) as Record<string, [string, string][]>);
export const getXrefs = (book: string) => fetchJson<Record<string, [string, number][]>>(`/data/xref/${book}.json`).catch(() => ({}) as Record<string, [string, number][]>);

export type CommentaryChapter = { number: number; content: { type: string; number: number; content: (string | { text?: string })[] }[] };
/** Free Use Bible API (domínio público), a mesma fonte do site em produção */
export async function getCommentary(id: string, bookId: string, ch: number): Promise<CommentaryChapter | null> {
  const usfm = BOOK_BY_ID[bookId]?.usfm;
  if (!usfm) return null;
  try {
    const d = await fetchJson<{ chapter: CommentaryChapter }>(`https://bible.helloao.org/api/c/${id}/${usfm}/${ch}.json`);
    return d.chapter;
  } catch {
    return null;
  }
}
