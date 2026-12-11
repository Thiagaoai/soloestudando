// ESV sob demanda pela API oficial da Crossway (api.esv.org), dentro dos termos:
// - chave no servidor (npx wrangler secret put ESV_API_KEY), nunca no navegador;
// - um capítulo por pedido (sempre menos de 500 versículos e menos da metade do livro);
// - nada é guardado em cache no servidor nem no aparelho (os termos limitam o cache a 500 versículos);
// - o app mostra o aviso de copyright da ESV e o link para www.esv.org junto do texto.
import booksData from "@/data/books.json";

export const runtime = "nodejs";
const books = booksData as { id: string; en: string; chapters: number }[];

export async function GET(req: Request) {
  const key = process.env.ESV_API_KEY;
  if (new URL(req.url).searchParams.has("probe")) return Response.json({ enabled: !!key }, { headers: { "Cache-Control": "no-store" } });
  if (!key) return Response.json({ error: "ESV indisponível: defina ESV_API_KEY no servidor." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  const u = new URL(req.url);
  const b = books.find((x) => x.id === u.searchParams.get("book"));
  const ch = +(u.searchParams.get("ch") || 0);
  if (!b || !ch || ch > b.chapters) return Response.json({ error: "Referência inválida." }, { status: 400 });
  const q = new URLSearchParams({
    q: `${b.en} ${ch}`,
    "include-passage-references": "false",
    "include-verse-numbers": "true",
    "include-first-verse-numbers": "true",
    "include-footnotes": "false",
    "include-headings": "false",
    "include-short-copyright": "false",
    "include-copyright": "false",
    "indent-paragraphs": "0",
    "indent-poetry": "false",
  });
  const r = await fetch(`https://api.esv.org/v3/passage/text/?${q}`, { headers: { Authorization: `Token ${key}` } });
  if (!r.ok) return Response.json({ error: `ESV API: ${r.status}` }, { status: r.status === 429 ? 429 : 502, headers: { "Cache-Control": "no-store" } });
  const j = (await r.json()) as { passages?: string[] };
  const text = (j.passages || []).join(" ").replace(/\s+/g, " ").trim();
  // "[16] For God so loved..." -> versículos
  const verses: string[] = [];
  for (const m of text.matchAll(/\[(\d+)\]\s*([^[]*)/g)) verses[+m[1] - 1] = m[2].trim();
  return Response.json(
    { verses: Array.from({ length: verses.length }, (_, i) => verses[i] ?? "") },
    { headers: { "Cache-Control": "no-store" } },
  );
}
