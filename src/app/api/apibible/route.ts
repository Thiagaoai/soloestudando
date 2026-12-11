// Traduções modernas com direitos autorais pela API oficial API.Bible (https://api.bible), só se houver chave:
//   npx wrangler secret put API_BIBLE_KEY
// Termos atendidos (https://api.bible/terms-and-conditions):
// - a chave fica no servidor; o navegador recebe só o texto, o aviso de copyright e o fumsToken;
// - um capítulo por pedido (a API limita a 200 versículos; o maior capítulo, Sl 119, tem 176);
// - nada é guardado em cache (Cache-Control: no-store; o service worker ignora /api/), então não há cópia a atualizar em 30 dias;
// - o navegador reporta cada leitura ao FUMS (fums("trackView", token)), obrigatório para apps web;
// - cada página mostra a sigla, o copyright devolvido pela API e o link para api.bible;
// - o texto não é enviado ao assistente de IA nem a nenhuma tradução automática.
import booksData from "@/data/books.json";

export const runtime = "nodejs";
const books = booksData as { id: string; usfm: string; chapters: number; verses: number[] }[];
const BASE = "https://rest.api.bible/v1";

// siglas como aparecem no catálogo da API.Bible (Sociedade Bíblica do Brasil e Tyndale House)
const APIBIBLE_VERSIONS: Record<string, string> = {
  ara: "ARA",
  naa: "NAA",
  arc: "ARC",
  ntlh: "NTLH",
  tb: "TB",
  nvt: "NVT",
};

let catalog: Promise<Record<string, string>> | null = null; // sigla -> bibleId (por instância)
function resolveIds(key: string) {
  catalog ??= fetch(`${BASE}/bibles?language=por`, { headers: { "api-key": key } })
    .then((r) => (r.ok ? r.json() : { data: [] }))
    .then((j: { data?: { id: string; abbreviation?: string; abbreviationLocal?: string }[] }) => {
      const m: Record<string, string> = {};
      for (const b of j.data || []) for (const a of [b.abbreviation, b.abbreviationLocal]) if (a) m[a.toUpperCase()] = b.id;
      return m;
    })
    .catch(() => {
      catalog = null;
      return {};
    });
  return catalog;
}

type Node = { name?: string; text?: string; attrs?: { verseId?: string }; items?: Node[] };
function collect(nodes: Node[], out: Record<string, string>, cur?: string) {
  for (const n of nodes) {
    const vid = n.attrs?.verseId || cur;
    if (n.text && vid) out[vid] = (out[vid] || "") + n.text;
    if (n.items) collect(n.items, out, vid);
  }
}

const noStore = { "Cache-Control": "no-store" };
export async function GET(req: Request) {
  const key = process.env.API_BIBLE_KEY;
  const u = new URL(req.url);
  if (u.searchParams.has("probe")) {
    if (!key) return Response.json({ enabled: false, versions: [] }, { headers: noStore });
    const ids = await resolveIds(key);
    return Response.json({ enabled: true, versions: Object.entries(APIBIBLE_VERSIONS).filter(([, a]) => ids[a]).map(([k]) => k) }, { headers: noStore });
  }
  if (!key) return Response.json({ error: "API.Bible indisponível: falta API_BIBLE_KEY no servidor." }, { status: 503, headers: noStore });
  const abbr = APIBIBLE_VERSIONS[u.searchParams.get("v") || ""];
  const b = books.find((x) => x.id === u.searchParams.get("book"));
  const ch = +(u.searchParams.get("ch") || 0);
  if (!abbr || !b || !ch || ch > b.chapters) return Response.json({ error: "Pedido inválido." }, { status: 400, headers: noStore });
  const bibleId = (await resolveIds(key))[abbr];
  if (!bibleId) return Response.json({ error: `${abbr} não está disponível para esta chave.` }, { status: 404, headers: noStore });
  const last = b.verses[ch - 1];
  const q = new URLSearchParams({ "content-type": "json", "include-notes": "false", "include-titles": "false", "include-verse-numbers": "false" });
  const r = await fetch(`${BASE}/bibles/${bibleId}/passages/${b.usfm}.${ch}.1-${b.usfm}.${ch}.${last}?${q}`, { headers: { "api-key": key } });
  if (!r.ok) return Response.json({ error: `API.Bible: ${r.status}` }, { status: r.status === 429 ? 429 : 502, headers: noStore });
  const j = (await r.json()) as { data?: { content?: Node[]; copyright?: string }; meta?: { fumsToken?: string } };
  const byVerse: Record<string, string> = {};
  collect(j.data?.content || [], byVerse);
  const verses = Array.from({ length: last }, (_, i) => (byVerse[`${b.usfm}.${ch}.${i + 1}`] || "").replace(/\s+/g, " ").trim());
  return Response.json({ verses, copyright: j.data?.copyright || "", fumsToken: j.meta?.fumsToken || "", abbr }, { headers: noStore });
}
