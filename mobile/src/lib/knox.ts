// Knox: o mesmo assistente do site (POST /api/assistente), com o mesmo tipo de material de estudo.
// Só entram textos livres (Bíblia Livre, KJV, original, léxico, contexto, comentários, confissões).
// Nunca entram a ESV nem textos da API.Bible.
import { fetch as expoFetch } from "expo/fetch";
import { BOOK_CONTEXT, episodesFor } from "../data/context";
import { getBookText, getCommentary, getConfDoc, getConfIdx, getLex, getOrig, getXrefs, SITE } from "./api";
import { BOOK_BY_ID, formatPassage } from "./books";
import { parseGreekMorph, parseHebrewMorph } from "./morph";
import { toWords } from "./words";

export type Source = { id: string; label: string; text: string };
export type Msg = { role: "user" | "assistant"; content: string };

const stripHtml = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

export async function knoxEnabled() {
  try {
    const r = await fetch(`${SITE}/api/assistente`);
    return ((await r.json()) as { enabled: boolean }).enabled;
  } catch {
    return false;
  }
}

export async function buildSources(bookId: string, chapter: number, vStart: number, vEnd: number): Promise<Source[]> {
  const book = BOOK_BY_ID[bookId];
  const out: Source[] = [];
  const add = (label: string, text: string) => text.trim() && out.push({ id: `S${out.length + 1}`, label, text: text.trim() });
  const range = (arr: string[] | undefined) =>
    Array.from({ length: vEnd - vStart + 1 }, (_, i) => `${vStart + i}. ${(arr?.[vStart + i - 1] || "").replace(/[[\]‹›¶]/g, "")}`).join("\n");
  const p = formatPassage({ book, chapter, vStart, vEnd });
  const [bl, kjv, orig] = await Promise.all([getBookText("blivre", bookId), getBookText("kjv", bookId), getOrig(bookId, chapter).catch(() => null)]);
  add(`${p} — Bíblia Livre`, range(bl[chapter - 1]));
  add(`${p} — King James Version`, range(kjv[chapter - 1]));
  const strongs = new Set<string>();
  if (orig) {
    const lines: string[] = [];
    for (let v = vStart; v <= vEnd; v++) {
      const ws = toWords(orig.lang, orig.v[v] || []).filter((w) => w.lang === "he" || w.inNA);
      lines.push(
        `v. ${v}: ` +
          ws
            .map((w) => {
              const m = w.lang === "he" ? parseHebrewMorph(w.morph).summary : parseGreekMorph(w.morph).summary;
              if (w.strong) strongs.add(w.strong);
              return `${w.text} (${w.translit}; ${w.strong}; ${w.morph} = ${m}; "${w.gloss}")`;
            })
            .join(" | "),
      );
    }
    add(`Texto original (${orig.lang === "he" ? "hebraico WLC, TAHOT" : "grego NA28/TR, TAGNT"}) com morfologia`, lines.join("\n"));
  }
  const lexLines: string[] = [];
  for (const s of [...strongs].slice(0, 30)) {
    const l = await getLex(s);
    if (!l || l.entry.n > 4000) continue;
    const e = l.entry;
    lexLines.push(
      `${l.key} ${e.l} (${e.t}): glosa "${e.g}"; ${e.n} ocorrências` +
        (e.s ? `; Strong: ${e.s.def}; KJV: ${e.s.kjv}` : "") +
        (e.dod ? `; Dodson: ${e.dod[1]}` : "") +
        (e.d ? `; Abbott-Smith: ${stripHtml(e.d).slice(0, 700)}` : "") +
        (e.bdb ? `; BDB: ${stripHtml(e.bdb).slice(0, 700)}` : ""),
    );
  }
  add("Léxico (Strong, Abbott-Smith, BDB, Dodson; STEPBible)", lexLines.join("\n"));
  const ctx = BOOK_CONTEXT[bookId];
  if (ctx)
    add(
      `Contexto histórico de ${book.pt} (conteúdo do app)`,
      `Autor: ${ctx.autor}\nData: ${ctx.data}\nDestinatários: ${ctx.destinatarios}\nCenário: ${ctx.cenario}\nContexto: ${ctx.contexto}\nPropósito: ${ctx.proposito}\nLeitura reformada: ${ctx.cristo}`,
    );
  for (const e of episodesFor(bookId, chapter)) add(`Episódio: ${e.title} (${e.data})`, e.texto);
  const comm: [string, string][] = [["john-calvin", "João Calvino, Comentários"], ["matthew-henry", "Matthew Henry, Comentário"], ["john-gill", "John Gill, Exposição"]];
  const results = await Promise.all(comm.map(([id]) => getCommentary(id, bookId, chapter)));
  results.forEach((c, i) => {
    if (!c) return;
    const entries = c.content.filter((e) => e.type === "verse");
    const picked = entries.filter((e, k) => e.number <= vEnd && (entries[k + 1]?.number ?? 999) - 1 >= vStart);
    const text = picked.map((e) => `[v. ${e.number}] ${e.content.map((x) => (typeof x === "string" ? x : x.text || "")).join(" ")}`).join("\n\n");
    add(`${comm[i][1]} sobre ${book.abbr} ${chapter} (inglês)`, text.length > 9000 ? text.slice(0, 9000) + " […trecho]" : text);
  });
  const idx = await getConfIdx(bookId);
  const seen = new Set<string>();
  for (let v = vStart; v <= vEnd; v++) {
    for (const [doc, k] of idx[`${chapter}:${v}`] || []) {
      if (seen.has(doc + k) || seen.size >= 10) continue;
      seen.add(doc + k);
      const d = await getConfDoc(doc).catch(() => null);
      const s = d?.sections.find((x) => x.k === k);
      if (d && s) add(`${d.title} ${s.label} (cita o v. ${v})`, (s.q ? `${s.q} ${s.a}` : s.text || "").replace(/\[\d+\]/g, ""));
    }
  }
  const x = await getXrefs(bookId);
  const refs = new Map<string, number>();
  for (let v = vStart; v <= vEnd; v++) for (const [r, n] of x[`${chapter}:${v}`] || []) refs.set(r, (refs.get(r) || 0) + n);
  const top = [...refs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([r]) => r);
  if (top.length) add("Referências cruzadas mais relevantes (OpenBible/TSK)", top.join("; "));
  return out;
}

/** envia a pergunta e devolve o texto em partes (streaming), como no site */
export async function askKnox(passage: string, question: string, sources: Source[], history: Msg[], onText: (t: string) => void) {
  const r = await expoFetch(`${SITE}/api/assistente`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ passage, question, sources, history }),
  });
  if (!r.ok) {
    let msg = `Erro ${r.status}`;
    try {
      msg = ((await r.json()) as { error?: string }).error || msg;
    } catch {}
    throw new Error(msg);
  }
  const reader = r.body?.getReader();
  if (!reader) {
    onText(await r.text());
    return;
  }
  const dec = new TextDecoder();
  let acc = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    acc += dec.decode(value, { stream: true });
    onText(acc);
  }
}
