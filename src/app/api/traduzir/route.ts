// Tradução sob demanda (comentários e obras da biblioteca) para o português, com cache.
// Opcional: requer ANTHROPIC_API_KEY no servidor. O texto é de domínio público.
import { createHash } from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";

export const runtime = "nodejs";
export const maxDuration = 300;

const MAX = 24000;
const cache = new Map<string, string>(); // cache em memória da instância (o navegador também guarda)

const SYSTEM = `Você traduz textos teológicos clássicos de domínio público (comentários bíblicos de Calvino, Matthew Henry, John Gill, Keil-Delitzsch, notas de Genebra, puritanos e obras reformadas) do inglês (ou latim) para o português do Brasil.
- Tradução fiel e fluente, em registro culto, com o vocabulário teológico reformado usual em português (justificação, santificação, aliança, expiação, eleição, graça comum...).
- Mantenha nomes próprios na forma portuguesa usual (Moisés, Paulo, Agostinho, Crisóstomo) e as referências bíblicas no formato do original.
- Não traduza palavras hebraicas ou gregas; mantenha-as e, se houver transliteração, mantenha-a.
- Preserve a divisão em parágrafos. Não acrescente notas, títulos ou comentários seus.
Devolva apenas a tradução.`;

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    return Response.json({ error: "Tradução desativada: defina ANTHROPIC_API_KEY nas variáveis de ambiente do servidor." }, { status: 503 });
  }
  let body: { text?: string; source?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Requisição inválida." }, { status: 400 });
  }
  const text = (body.text || "").trim();
  if (!text) return Response.json({ error: "Texto vazio." }, { status: 400 });
  if (text.length > MAX) return Response.json({ error: `Trecho longo demais (máx. ${MAX} caracteres).` }, { status: 413 });
  const key = createHash("sha256").update(text).digest("hex");
  const hit = cache.get(key);
  if (hit) return Response.json({ text: hit, cached: true });

  const client = new Anthropic();
  try {
    const msg = await client.messages
      .stream({
        model: "claude-opus-5-5",
        max_tokens: 32000,
        output_config: { effort: "low" },
        system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: `${body.source ? `Fonte: ${body.source.slice(0, 200)}\n\n` : ""}<texto>\n${text}\n</texto>` }],
      })
      .finalMessage();
    if (msg.stop_reason === "refusal") return Response.json({ error: "A tradução deste trecho foi recusada pelo modelo." }, { status: 422 });
    const out = msg.content
      .filter((c): c is Anthropic.TextBlock => c.type === "text")
      .map((c) => c.text)
      .join("")
      .trim();
    if (cache.size > 2000) cache.delete(cache.keys().next().value!);
    cache.set(key, out);
    return Response.json({ text: out, truncated: msg.stop_reason === "max_tokens" });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return Response.json({ error: "Muitas traduções agora; tente de novo em instantes." }, { status: 429 });
    if (e instanceof Anthropic.AuthenticationError) return Response.json({ error: "Chave da API inválida no servidor." }, { status: 500 });
    if (e instanceof Anthropic.APIError) return Response.json({ error: `Erro da API (${e.status}).` }, { status: 502 });
    return Response.json({ error: "Falha de conexão com a API." }, { status: 502 });
  }
}
