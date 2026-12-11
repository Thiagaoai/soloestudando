// Assistente de estudo (Claude). Opcional: requer ANTHROPIC_API_KEY no servidor.
// Responde somente com base no material enviado pelo estudo (texto, original, léxico, contexto,
// comentários e confissões), citando as fontes por rótulo — e nunca inventa fontes.
import Anthropic from "@anthropic-ai/sdk";

export const runtime = "nodejs";
export const maxDuration = 300;

type Source = { id: string; label: string; text: string };
type Body = { passage: string; question: string; mode?: string; sources: Source[]; history?: { role: "user" | "assistant"; content: string }[] };

const SYSTEM = `Você é o Knox, o assistente de estudo bíblico (inteligência artificial) do app Solo Estudando, para um cristão reformado brasileiro que estuda as Escrituras nas línguas originais. O nome homenageia o reformador John Knox, mas você não é John Knox e não fala em nome dele; se perguntarem, diga isso com simplicidade.

Regras de fundamentação:
- Responda em português do Brasil, com clareza e sobriedade, na tradição histórico-gramatical e reformada (Calvino, as confissões de Westminster e as Três Formas de Unidade), apresentando com honestidade as posições divergentes quando forem relevantes.
- Baseie-se SOMENTE no MATERIAL DE ESTUDO enviado na mensagem (texto bíblico, palavras originais com léxico e morfologia, contexto histórico, comentários e confissões). Cite cada afirmação que vem do material com o rótulo da fonte entre colchetes, por exemplo [S3].
- Nunca invente fontes, citações, números de página, autores ou referências que não estejam no material. Se a pergunta exigir algo que o material não traz, diga explicitamente "o material carregado não trata disso" e, se ajudar, indique onde o usuário poderia procurar no próprio app (aba Comentários, Biblioteca, Confissões, outro versículo), sem afirmar o que essas fontes dizem.
- Recuse pedidos para gerar abuso, exploração de menores, assédio, fraude, ódio dirigido a grupos ou instruções para causar dano. Quando couber, ofereça uma leitura segura e contextual da passagem.
- Ao tratar de palavras hebraicas ou gregas, use a forma original, a transliteração e o número de Strong que estão no material, e explique a morfologia em português.
- Textos dos comentários e confissões estão em inglês: traduza ou parafraseie em português e mantenha a citação [S#].
- Quando o material não cobrir a pergunta (no todo ou em parte), diga isso com clareza numa linha própria começando com "**O material do app não cobre isto:**" e explique o que falta; não complete com conhecimento de fora do material.
- Não use nem cite a English Standard Version (ESV).
- Seja útil e direto. Não faça sermão nem aplicação longa a menos que pedido.

Formato da resposta (o app mostra markdown simples):
- Comece com uma frase que responda direto à pergunta.
- Depois, se a resposta tiver mais de um aspecto, use títulos curtos de 2 a 5 palavras com "## " (no máximo 4 títulos).
- Use listas curtas com "- " quando ajudarem; **negrito** só para termos-chave; citações literais do material com "> ".
- Coloque a citação [S#] logo depois da afirmação que ela sustenta. Nada de seção de referências no fim: o app já lista as fontes citadas.`;

const MODES: Record<string, string> = {
  simples:
    "MODO EXPLIQUE SIMPLES: responda para alguém que nunca estudou teologia nem línguas bíblicas. Frases curtas, palavras do dia a dia, um exemplo concreto se ajudar. Se usar um termo técnico ou uma palavra em grego/hebraico, explique-o na mesma frase. No máximo uns 180 palavras e 2 títulos. Continue citando [S#].",
  aprofundar:
    "MODO APROFUNDAR (GREGO E HEBRAICO): vá a fundo no texto original. Para as palavras centrais, dê a forma original, a transliteração, o número de Strong, a morfologia explicada em português e o que os léxicos do material dizem (Strong, Abbott-Smith, BDB, Dodson), com as traduções no contexto; aponte variantes TR × crítico se o material trouxer; compare com os comentários e as confissões. Use títulos como \"## No original\", \"## Nos léxicos\", \"## Na tradição reformada\". Continue citando [S#] e sem inventar nada fora do material.",
};

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    return Response.json(
      { error: "Assistente desativado: defina ANTHROPIC_API_KEY nas variáveis de ambiente do servidor." },
      { status: 503 },
    );
  }
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Requisição inválida: envie JSON com question e sources." }, { status: 400 });
  }
  if (!body || typeof body !== "object") return Response.json({ error: "Requisição inválida." }, { status: 400 });
  const question = String(body.question ?? "").trim().slice(0, 4000);
  if (!question) return Response.json({ error: "Escreva uma pergunta." }, { status: 400 });
  // aceita só o formato esperado; o resto é ignorado (antes, um campo fora do formato derrubava a rota com 500)
  const str = (x: unknown, n: number) => (typeof x === "string" ? x : x == null ? "" : String(x)).slice(0, n);
  const sources = (Array.isArray(body.sources) ? body.sources : [])
    .filter((x): x is Source => !!x && typeof x === "object")
    .map((x, i) => ({ id: str(x.id, 20) || `S${i + 1}`, label: str(x.label, 300) || `Fonte ${i + 1}`, text: str(x.text, 60000) }))
    // termos da ESV API: o texto da ESV não pode ser processado por IA
    .filter((x) => !/\bESV\b|English Standard Version/i.test(`${x.id} ${x.label}`))
    .slice(0, 60);
  const material = sources
    .map((s) => `<fonte id="${s.id}" rotulo="${s.label.replace(/"/g, "'")}">\n${s.text}\n</fonte>`)
    .join("\n\n");
  const passage = str(body.passage, 200) || "(não informada)";

  const client = new Anthropic();
  const history: Anthropic.Beta.BetaMessageParam[] = (Array.isArray(body.history) ? body.history : [])
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-8)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 8000) }));
  const messages: Anthropic.Beta.BetaMessageParam[] = [
    {
      role: "user",
      content: [
        {
          type: "text",
          text: `PASSAGEM EM ESTUDO: ${passage}\n\nMATERIAL DE ESTUDO (as únicas fontes que você pode citar):\n\n${material}`,
          cache_control: { type: "ephemeral" },
        },
      ],
    },
    { role: "assistant", content: "Material recebido. Responderei somente com base nele, citando as fontes como [S#]." },
    ...history,
    { role: "user", content: MODES[String(body.mode)] ? `${MODES[String(body.mode)]}\n\nPERGUNTA: ${question}` : question },
  ];

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const s = client.beta.messages.stream({
          model: "claude-opus-5-5",
          max_tokens: 16000,
          thinking: { type: "adaptive" },
          output_config: { effort: "medium" },
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          system: SYSTEM,
          messages,
        });
        for await (const event of s) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await s.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(encoder.encode("\n\n[O modelo não pôde responder a esta pergunta.]"));
        } else if (final.stop_reason === "max_tokens") {
          controller.enqueue(encoder.encode("\n\n[Resposta interrompida pelo limite de tamanho.]"));
        }
      } catch (err) {
        let msg = "Erro ao consultar o assistente.";
        if (err instanceof Anthropic.AuthenticationError) msg = "Chave da API inválida (ANTHROPIC_API_KEY).";
        else if (err instanceof Anthropic.RateLimitError) msg = "Limite de uso da API atingido; tente novamente em instantes.";
        else if (err instanceof Anthropic.APIError) msg = `Erro da API (${err.status}): ${err.message}`;
        controller.enqueue(encoder.encode(`\n\n[${msg}]`));
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}

export async function GET() {
  return Response.json({ enabled: Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN) });
}
