// Busca textual feita no navegador (funciona em hospedagem estática / Cloudflare Workers sem custo de CPU no servidor).
import booksData from "@/data/books.json";
import { fetchJson } from "./data";

export type Hit = { kind: string; ref: string; title: string; snippet: string; href: string };
type ConfDoc = { id: string; title: string; abbr: string; sections: { k: string; label: string; title?: string; q?: string; a?: string; text?: string }[] };
const books = booksData as { id: string; slug: string; pt: string; abbr: string; testament: string }[];
const MAX = 300;

export const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function snippet(text: string, nText: string, q: string) {
  const i = nText.indexOf(q);
  if (i < 0) return text.slice(0, 200);
  const a = Math.max(0, i - 90);
  return (a > 0 ? "…" : "") + text.slice(a, i + q.length + 140) + "…";
}

export async function search(
  rawQ: string,
  scope: string,
  ver: string,
  testament: string,
  onProgress?: (done: number, total: number) => void,
): Promise<{ hits: Hit[]; total: number }> {
  const q = norm(rawQ.trim());
  const hits: Hit[] = [];
  let total = 0;
  if (q.length < 3) return { hits, total };
  if (scope === "biblia") {
    const v = ["blivre", "bpm", "kjv", "bsb", "rv"].includes(ver) ? ver : "blivre";
    const B = await fetchJson<Record<string, string[][]>>(`/data/text/${v}/_all.json`);
    for (const b of books) {
      if (testament && b.testament !== testament) continue;
      (B[b.id] || []).forEach((ch, ci) =>
        ch.forEach((t, vi) => {
          const clean = (t || "").replace(/[[\]‹›¶]/g, "");
          if (norm(clean).includes(q)) {
            total++;
            if (hits.length < MAX) hits.push({ kind: "Bíblia", ref: `${b.abbr} ${ci + 1}:${vi + 1}`, title: b.pt, snippet: clean, href: `/estudo/${b.slug}/${ci + 1}?v=${vi + 1}` });
          }
        }),
      );
    }
  } else if (scope === "confissoes") {
    const docs = await fetchJson<{ id: string }[]>(`/data/conf/docs.json`);
    let done = 0;
    for (const d0 of docs) {
      const d = await fetchJson<ConfDoc>(`/data/conf/doc/${d0.id}.json`);
      onProgress?.(++done, docs.length);
      for (const s of d.sections) {
        const text = [s.title, s.q, s.a, s.text].filter(Boolean).join(" — ").replace(/\[\d+\]/g, "");
        const n = norm(text);
        if (n.includes(q)) {
          total++;
          if (hits.length < MAX) hits.push({ kind: "Confissão", ref: `${d.abbr} ${s.label}`, title: d.title, snippet: snippet(text, n, q), href: `/confissoes/${d.id}#s-${encodeURIComponent(s.k)}` });
        }
      }
    }
  } else if (scope === "biblioteca") {
    const works = await fetchJson<{ id: string; title: string; author: string }[]>(`/data/lib/works.json`);
    let done = 0;
    for (const w of works) {
      // não guarda em cache: a biblioteca inteira tem ~30 MB
      const secs: { t: string; p: string[] }[] = await fetch(`/data/lib/${w.id}/_all.json`).then((r) => (r.ok ? r.json() : []));
      onProgress?.(++done, works.length);
      secs.forEach((s, i) => {
        const text = s.p.join("\n");
        const n = norm(text);
        if (n.includes(q)) {
          total++;
          if (hits.length < MAX) hits.push({ kind: "Biblioteca", ref: s.t.slice(0, 80), title: `${w.author} — ${w.title}`, snippet: snippet(text, n, q), href: `/biblioteca/${w.id}/${i}` });
        }
      });
    }
  }
  return { hits, total };
}

// ---------------------------------------------------------------- busca no original (lema, forma, transliteração)
export type OrigHit = { strong: string; lemma: string; translit: string; gloss: string; n: number };
const normOrig = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-֑ͯ-ׇ]/g, "")
    .replace(/ς/g, "σ")
    .toLowerCase()
    .replace(/[^a-zα-ωא-ת]/g, "");
/** procura no índice do texto original (TAHOT/TAGNT); devolve os lemas (Strong) que casam */
export async function searchOriginal(q: string): Promise<OrigHit[]> {
  const k = normOrig(q.trim());
  if (k.length < 2 || /\s/.test(q.trim())) return [];
  const idx = await fetchJson<{ f: Record<string, string[]>; l: Record<string, [string, string, string, number]> }>(`/data/orig-index.json`);
  return (idx.f[k] || []).map((s) => {
    const [lemma, translit, gloss, n] = idx.l[s] || [s, "", "", 0];
    return { strong: s, lemma, translit, gloss, n };
  });
}
