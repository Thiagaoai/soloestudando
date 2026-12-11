// ROTA TEMPORÁRIA (remover depois da tradução do léxico): repassa à API da Anthropic só as chamadas
// do lote de tradução (Message Batches), usando a chave que existe apenas no Worker.
// Protegida pelo segredo TRANSLATE_TOKEN (cabeçalho x-admin-token); sem ele, 404.
export const runtime = "nodejs";
export const maxDuration = 300;

const API = "https://api.anthropic.com/v1/messages/batches";
function authorized(req: Request) {
  const t = process.env.TRANSLATE_TOKEN;
  return !!t && t.length >= 32 && req.headers.get("x-admin-token") === t;
}
const headers = () => ({
  "x-api-key": process.env.ANTHROPIC_API_KEY || "",
  "anthropic-version": "2023-06-01",
  "content-type": "application/json",
});

// cria o lote: o corpo { requests: [...] } é repassado sem alteração
export async function POST(req: Request) {
  if (!authorized(req)) return new Response("Not found", { status: 404 });
  const r = await fetch(API, { method: "POST", headers: headers(), body: req.body, duplex: "half" } as RequestInit);
  return new Response(r.body, { status: r.status, headers: { "content-type": r.headers.get("content-type") || "application/json" } });
}

// ?id=msgbatch_…            → estado do lote
// ?id=msgbatch_…&results=1  → resultados (JSONL)
export async function GET(req: Request) {
  if (!authorized(req)) return new Response("Not found", { status: 404 });
  const u = new URL(req.url);
  const id = u.searchParams.get("id") || "";
  if (!/^msgbatch_[A-Za-z0-9]+$/.test(id)) return Response.json({ error: "id inválido" }, { status: 400 });
  const r = await fetch(`${API}/${id}${u.searchParams.get("results") ? "/results" : ""}`, { headers: headers() });
  return new Response(r.body, { status: r.status, headers: { "content-type": r.headers.get("content-type") || "application/json" } });
}
