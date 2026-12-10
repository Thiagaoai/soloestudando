// Busca textual em todos os textos: Bíblia (BLIVRE, BPM, KJV, LXX), confissões e biblioteca.
import fs from "node:fs";
import path from "node:path";
import booksData from "@/data/books.json";

export const runtime = "nodejs";
const DATA = path.join(process.cwd(), "public/data");
type Hit = { kind: string; ref: string; title: string; snippet: string; href: string };

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const books = booksData as { id: string; slug: string; pt: string; abbr: string; testament: string }[];

let bibleCache: Record<string, Record<string, string[][]>> | null = null;
function bible() {
  if (bibleCache) return bibleCache;
  bibleCache = {};
  for (const ver of ["blivre", "bpm", "kjv"]) {
    bibleCache[ver] = {};
    for (const b of books) bibleCache[ver][b.id] = JSON.parse(fs.readFileSync(path.join(DATA, `text/${ver}/${b.id}.json`), "utf8"));
  }
  return bibleCache;
}
let confCache: { id: string; title: string; abbr: string; sections: { k: string; label: string; title?: string; q?: string; a?: string; text?: string }[] }[] | null = null;
function confs() {
  if (confCache) return confCache;
  const docs: { id: string }[] = JSON.parse(fs.readFileSync(path.join(DATA, "conf/docs.json"), "utf8"));
  confCache = docs.map((d) => JSON.parse(fs.readFileSync(path.join(DATA, `conf/doc/${d.id}.json`), "utf8")));
  return confCache;
}
let libCache: { id: string; title: string; author: string; secs: { t: string; text: string; n: string }[] }[] | null = null;
function lib() {
  if (libCache) return libCache;
  const works: { id: string; title: string; author: string; n: number }[] = JSON.parse(fs.readFileSync(path.join(DATA, "lib/works.json"), "utf8"));
  libCache = works.map((w) => ({
    ...w,
    secs: Array.from({ length: w.n }, (_, i) => {
      const s = JSON.parse(fs.readFileSync(path.join(DATA, `lib/${w.id}/${i}.json`), "utf8"));
      const text = s.p.join("\n");
      return { t: s.t, text, n: norm(text) };
    }),
  }));
  return libCache;
}

function snippet(text: string, nText: string, q: string) {
  const i = nText.indexOf(q);
  if (i < 0) return text.slice(0, 200);
  const a = Math.max(0, i - 90);
  return (a > 0 ? "…" : "") + text.slice(a, i + q.length + 140) + "…";
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = norm((url.searchParams.get("q") || "").trim());
  const scope = url.searchParams.get("scope") || "biblia";
  const ver = url.searchParams.get("ver") || "blivre";
  const testament = url.searchParams.get("t") || "";
  if (q.length < 3) return Response.json({ hits: [], total: 0 });
  const hits: Hit[] = [];
  let total = 0;
  const MAX = 300;
  if (scope === "biblia") {
    const B = bible()[ver] || bible().blivre;
    for (const b of books) {
      if (testament && b.testament !== testament) continue;
      B[b.id].forEach((ch, ci) =>
        ch.forEach((t, vi) => {
          const clean = t.replace(/[[\]‹›¶]/g, "");
          const n = norm(clean);
          if (n.includes(q)) {
            total++;
            if (hits.length < MAX)
              hits.push({ kind: "Bíblia", ref: `${b.abbr} ${ci + 1}:${vi + 1}`, title: b.pt, snippet: clean, href: `/estudo/${b.slug}/${ci + 1}?v=${vi + 1}` });
          }
        }),
      );
    }
  } else if (scope === "confissoes") {
    for (const d of confs())
      for (const s of d.sections) {
        const text = [s.title, s.q, s.a, s.text].filter(Boolean).join(" — ").replace(/\[\d+\]/g, "");
        const n = norm(text);
        if (n.includes(q)) {
          total++;
          if (hits.length < MAX) hits.push({ kind: "Confissão", ref: `${d.abbr} ${s.label}`, title: d.title, snippet: snippet(text, n, q), href: `/confissoes/${d.id}#s-${encodeURIComponent(s.k)}` });
        }
      }
  } else if (scope === "biblioteca") {
    for (const w of lib())
      w.secs.forEach((s, i) => {
        if (s.n.includes(q)) {
          total++;
          if (hits.length < MAX) hits.push({ kind: "Biblioteca", ref: s.t.slice(0, 80), title: `${w.author} — ${w.title}`, snippet: snippet(s.text, s.n, q), href: `/biblioteca/${w.id}/${i}` });
        }
      });
  }
  return Response.json({ hits, total });
}
