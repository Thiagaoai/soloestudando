import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { KVNamespace, RateLimit } from "@cloudflare/workers-types";

declare global {
  interface CloudflareEnv {
    SUPORTE: KVNamespace;
    LIMITE_SUPORTE: RateLimit;
  }
}

const LIMITE_BYTES = 32_768;
const TIPOS = ["suporte", "privacidade", "resposta-knox"];

export async function POST(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "Envie o formulário em JSON." }, { status: 415 });
  }
  const grande = () => Response.json({ error: "Reduza o tamanho da mensagem." }, { status: 413 });
  if (Number(req.headers.get("content-length")) > LIMITE_BYTES) return grande();
  try {
    const { env } = await getCloudflareContext({ async: true });
    const { success } = await env.LIMITE_SUPORTE.limit({ key: req.headers.get("cf-connecting-ip") || "local" });
    if (!success) return Response.json({ error: "Aguarde um minuto para enviar outra mensagem." }, { status: 429 });

    const reader = req.body?.getReader();
    if (!reader) return Response.json({ error: "A mensagem está vazia." }, { status: 400 });
    const decoder = new TextDecoder();
    let raw = "";
    let bytes = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > LIMITE_BYTES) { await reader.cancel(); return grande(); }
      raw += decoder.decode(value, { stream: true });
    }
    let data;
    try { data = JSON.parse(raw + decoder.decode()); } catch {}
    const tipo = data?.tipo;
    const mensagem = typeof data?.mensagem === "string" ? data.mensagem.trim() : "";
    const email = data?.email === undefined ? "" : typeof data.email === "string" ? data.email.trim() : null;
    if (!TIPOS.includes(tipo) || !mensagem || mensagem.length > 6000 || email === null ||
        (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))) {
      return Response.json({ error: "Revise o tipo, a mensagem (até 6.000 caracteres) e o e-mail de retorno." }, { status: 400 });
    }
    const protocolo = crypto.randomUUID();
    const recebido = new Date().toISOString();
    await env.SUPORTE.put(`atendimento:${recebido}:${protocolo}`, JSON.stringify({ protocolo, recebido, tipo, mensagem, email: email || undefined }), {
      expirationTtl: 90 * 24 * 60 * 60,
    });
    return Response.json({ protocolo }, { status: 201, headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "Não foi possível confirmar o recebimento. Tente novamente em instantes." }, { status: 503 });
  }
}
