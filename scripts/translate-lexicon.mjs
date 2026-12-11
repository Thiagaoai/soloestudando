// Traduz para português as glosas e definições dos léxicos (Strong grego e hebraico, Dodson,
// Abbott-Smith, BDB) com a API da Anthropic (Message Batches: metade do preço, assíncrono).
// O resultado vai para public/data/lex-pt/{balde}.json e o app mostra "tradução automática".
//
// Uso (precisa de ANTHROPIC_API_KEY, ou de um perfil `ant auth login`):
//   node scripts/translate-lexicon.mjs            # envia o lote (ou retoma o que já foi enviado) e espera
//   node scripts/translate-lexicon.mjs --dry-run  # só conta entradas e caracteres, sem chamar a API
//   node scripts/translate-lexicon.mjs --only G00,H30   # só alguns baldes
//   node scripts/translate-lexicon.mjs --model claude-opus-5-5 --retranslate
// É retomável: o id do lote fica em .cache/translate-lex.json; entradas já traduzidas são puladas.
//   TRANSLATE_PROXY=https://…/api/lote-traducao TRANSLATE_TOKEN=… node scripts/translate-lexicon.mjs
//     usa a chave do servidor por uma rota protegida (quando a chave só existe no Worker).
import fs from "node:fs";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const MODEL = opt("model", "claude-opus-5-5");
const DRY = flag("dry-run");
const RETRANSLATE = flag("retranslate"); // retraduz também o que já existe
const ONLY = opt("only", "")?.split(",").filter(Boolean);
const LEX = path.resolve("public/data/lex");
const OUT = path.resolve("public/data/lex-pt");
const STATE = path.resolve(".cache/translate-lex.json");
const CHUNK_CHARS = 14000;

const FIELDS = ["g", "def", "der", "dod0", "dod1", "d", "bdb"];
const SYSTEM = `Você traduz verbetes de léxicos bíblicos (Strong, Dodson, Abbott-Smith, Brown-Driver-Briggs) do inglês para o português do Brasil.
Regras:
- Traduza com precisão acadêmica e vocabulário teológico usual em português (ex.: "atonement" = "expiação", "righteousness" = "justiça", "covenant" = "aliança").
- NÃO traduza palavras hebraicas, aramaicas ou gregas, transliterações, números de Strong (G1234, H5678), abreviações bíblicas nem referências (Gen.1:1, Rom.3:24).
- Preserve EXATAMENTE as marcas HTML e de referência (<b>, <i>, <BR />, <br/>, <span class="...">, <ref='...'>...</ref>) e a ordem do texto; traduza só o texto entre elas.
- Abreviações gramaticais: traduza as comuns (n.m. = s.m., n.f. = s.f., vb. = verbo, adj. = adj., n.pr. = n.pr.); mantenha siglas de obras (LXX, MM, VGT, AS, Rec.).
- Campo vazio continua vazio. Não acrescente comentários.
Devolva um item por verbete, com a mesma chave "k".`;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["items"],
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["k", ...FIELDS],
        properties: Object.fromEntries([["k", { type: "string" }], ...FIELDS.map((f) => [f, { type: "string" }])]),
      },
    },
  },
};

function source(e) {
  return {
    g: e.g || "",
    def: e.s?.def?.trim() || "",
    der: e.s?.der?.trim() || "",
    dod0: e.dod?.[0] || "",
    dod1: e.dod?.[1] && e.dod[1] !== e.dod[0] ? e.dod[1] : "",
    d: e.d || "",
    bdb: e.bdb || "",
  };
}

// 1. monta os pedidos
const buckets = fs.readdirSync(LEX).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).filter((b) => !ONLY?.length || ONLY.includes(b));
fs.mkdirSync(OUT, { recursive: true });
const requests = [];
let entries = 0,
  chars = 0;
for (const b of buckets) {
  const lex = JSON.parse(fs.readFileSync(path.join(LEX, `${b}.json`), "utf8"));
  const done = fs.existsSync(path.join(OUT, `${b}.json`)) && !RETRANSLATE ? JSON.parse(fs.readFileSync(path.join(OUT, `${b}.json`), "utf8")) : {};
  let chunk = [],
    size = 0,
    n = 0;
  const flush = () => {
    if (!chunk.length) return;
    requests.push({
      custom_id: `${b}-${n++}`,
      params: {
        model: MODEL,
        max_tokens: 32000,
        output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
        system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: JSON.stringify({ items: chunk }) }],
      },
    });
    chunk = [];
    size = 0;
  };
  for (const [k, e] of Object.entries(lex)) {
    if (done[k]) continue;
    const s = source(e);
    const len = Object.values(s).join("").length;
    if (!len) continue;
    entries++;
    chars += len;
    if (size + len > CHUNK_CHARS) flush();
    chunk.push({ k, ...s });
    size += len;
  }
  flush();
}
console.log(`${entries} verbetes, ${(chars / 1e6).toFixed(1)} M caracteres, ${requests.length} pedidos (modelo ${MODEL})`);
if (DRY || !requests.length) process.exit(0);

// 2. envia (ou retoma) o lote — direto pela SDK ou pela rota protegida do Worker
const PROXY = process.env.TRANSLATE_PROXY;
const ph = () => ({ "x-admin-token": process.env.TRANSLATE_TOKEN || "", "content-type": "application/json" });
async function pj(r) {
  if (!r.ok) throw new Error(`proxy ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r.json();
}
const client = PROXY
  ? {
      messages: {
        batches: {
          create: (b) => fetch(PROXY, { method: "POST", headers: ph(), body: JSON.stringify(b) }).then(pj),
          retrieve: (id) => fetch(`${PROXY}?id=${id}`, { headers: ph() }).then(pj),
          results: async function* (id) {
            const r = await fetch(`${PROXY}?id=${id}&results=1`, { headers: ph() });
            if (!r.ok) throw new Error(`proxy ${r.status}`);
            const text = await r.text();
            for (const line of text.split("\n")) if (line.trim()) yield JSON.parse(line);
          },
        },
      },
    }
  : new Anthropic();
let state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, "utf8")) : {};
if (!state.batchId) {
  const batch = await client.messages.batches.create({ requests });
  state = { batchId: batch.id, model: MODEL, created: new Date().toISOString() };
  fs.mkdirSync(path.dirname(STATE), { recursive: true });
  fs.writeFileSync(STATE, JSON.stringify(state, null, 2));
  console.log(`lote enviado: ${batch.id}`);
} else console.log(`retomando lote ${state.batchId}`);

let batch;
for (;;) {
  batch = await client.messages.batches.retrieve(state.batchId);
  if (batch.processing_status === "ended") break;
  const c = batch.request_counts;
  console.log(`${batch.processing_status}: ${c.processing} em processamento, ${c.succeeded} prontos`);
  await new Promise((r) => setTimeout(r, 60_000));
}

// 3. grava os resultados por balde (chave = custom_id, nunca a posição)
const byBucket = {};
let ok = 0,
  failed = [];
for await (const r of PROXY ? client.messages.batches.results(state.batchId) : await client.messages.batches.results(state.batchId)) {
  const b = r.custom_id.split("-")[0];
  if (r.result.type !== "succeeded") {
    failed.push(`${r.custom_id}: ${r.result.type}`);
    continue;
  }
  const msg = r.result.message;
  if (msg.stop_reason === "refusal" || msg.stop_reason === "max_tokens") {
    failed.push(`${r.custom_id}: ${msg.stop_reason}`);
    continue;
  }
  const text = msg.content.find((c) => c.type === "text")?.text || "";
  try {
    for (const it of JSON.parse(text).items) {
      (byBucket[b] ||= {})[it.k] = {
        g: it.g || undefined,
        def: it.def || undefined,
        der: it.der || undefined,
        dod: it.dod0 ? [it.dod0, it.dod1 || it.dod0] : undefined,
        d: it.d || undefined,
        bdb: it.bdb || undefined,
      };
      ok++;
    }
  } catch {
    failed.push(`${r.custom_id}: JSON inválido`);
  }
}
for (const [b, m] of Object.entries(byBucket)) {
  const f = path.join(OUT, `${b}.json`);
  const prev = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
  fs.writeFileSync(f, JSON.stringify({ ...prev, ...m }));
}
fs.writeFileSync(path.resolve("public/data/lex-pt.json"), JSON.stringify(fs.readdirSync(OUT).filter((f) => /^[GH]\d+\.json$/.test(f)).map((f) => f.slice(0, -5)).sort()));
fs.writeFileSync(path.join(OUT, "_meta.json"), JSON.stringify({ model: state.model, batch: state.batchId, date: new Date().toISOString(), note: "tradução automática" }));
console.log(`${ok} verbetes traduzidos; ${failed.length} pedidos com falha${failed.length ? ":\n  " + failed.join("\n  ") : ""}`);
fs.rmSync(STATE, { force: true });
if (failed.length) console.log("Rode de novo para reenviar só o que falta (as entradas já gravadas são puladas).");
