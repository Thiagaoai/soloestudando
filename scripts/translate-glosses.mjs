// Traduz para português as glosas contextuais do texto original (TAHOT/TAGNT, Tyndale House/STEPBible, CC BY 4.0)
// com a API da Anthropic (Message Batches). Cada glosa distinta é traduzida uma vez; o resultado é gravado
// por capítulo em public/data/orig-pt/{livro}/{cap}.json ({ v: { "1": ["…", …] } }, na ordem das palavras).
//
//   node scripts/translate-glosses.mjs --dry-run
//   TRANSLATE_PROXY=https://…/api/lote-traducao TRANSLATE_TOKEN=… node scripts/translate-glosses.mjs
//   node scripts/translate-glosses.mjs --build     # só remonta os arquivos por capítulo a partir do mapa
// Retomável: o mapa fica em .cache/gloss-pt.json e o id do lote em .cache/translate-gloss.json.
import fs from "node:fs";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";

const args = process.argv.slice(2);
const DRY = args.includes("--dry-run");
const BUILD_ONLY = args.includes("--build");
const MODEL = "claude-opus-5-5";
const ORIG = path.resolve("public/data/orig");
const OUT = path.resolve("public/data/orig-pt");
const MAP = path.resolve(".cache/gloss-pt.json");
const STATE = path.resolve(".cache/translate-gloss.json");
const PER_REQ = 400;

const SYSTEM = `Você traduz glosas de um interlinear bíblico (hebraico/aramaico e grego → inglês, da Tyndale House) para o português do Brasil.
Cada glosa é a tradução de UMA palavra original no seu contexto. Regras:
- Traduza de forma curta e literal, como num interlinear: "and/ I returned" → "e/ eu voltei"; "you who [are]" → "vós que [sois]".
- Mantenha EXATAMENTE a pontuação estrutural: barras "/" (separam prefixos e sufixos), colchetes [ ] (palavras subentendidas), sinais < > (marcas gramaticais, ex.: "<obj.>" → "<obj.>", "<the>" → "<o>").
- Use as formas portuguesas usuais (tradição Almeida) dos nomes próprios quando forem bem conhecidas (Moses → Moisés, Jerusalem → Jerusalém); mantenha "Yahweh" como "Yahweh".
- Vocabulário teológico usual: righteousness → justiça, covenant → aliança, atonement → expiação, grace → graça.
- Não acrescente explicações. Se a glosa já não tiver nada a traduzir (só nome, número ou marca), devolva-a igual.
Devolva um item por glosa, com o mesmo índice "i".`;
const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["items"],
  properties: {
    items: {
      type: "array",
      items: { type: "object", additionalProperties: false, required: ["i", "pt"], properties: { i: { type: "integer" }, pt: { type: "string" } } },
    },
  },
};

// 1. glosas distintas
const chapters = [];
const glosses = new Set();
for (const b of fs.readdirSync(ORIG).filter((d) => fs.statSync(path.join(ORIG, d)).isDirectory())) {
  for (const f of fs.readdirSync(path.join(ORIG, b)).filter((f) => /^\d+\.json$/.test(f))) {
    const d = JSON.parse(fs.readFileSync(path.join(ORIG, b, f), "utf8"));
    chapters.push([b, f, d]);
    for (const ws of Object.values(d.v)) for (const w of ws) if (w[2]) glosses.add(w[2]);
  }
}
const map = fs.existsSync(MAP) ? JSON.parse(fs.readFileSync(MAP, "utf8")) : {};
const todo = [...glosses].filter((g) => !(g in map)).sort();
console.log(`${glosses.size} glosas distintas, ${todo.length} por traduzir (${(todo.join("").length / 1e6).toFixed(2)} M caracteres)`);

function build() {
  let n = 0;
  for (const [b, f, d] of chapters) {
    const v = {};
    for (const [k, ws] of Object.entries(d.v)) v[k] = ws.map((w) => (w[2] && map[w[2]]) || "");
    fs.mkdirSync(path.join(OUT, b), { recursive: true });
    fs.writeFileSync(path.join(OUT, b, f), JSON.stringify({ v }));
    n++;
  }
  fs.writeFileSync(path.join(OUT, "_meta.json"), JSON.stringify({ model: MODEL, date: new Date().toISOString(), note: "tradução automática das glosas da Tyndale House/STEPBible (CC BY 4.0)", translated: Object.keys(map).length }));
  console.log(`${n} capítulos gravados em public/data/orig-pt`);
}
if (DRY) process.exit(0);
if (BUILD_ONLY || !todo.length) {
  build();
  process.exit(0);
}

// 2. lote
const requests = [];
const index = {}; // custom_id -> glosas
for (let i = 0; i < todo.length; i += PER_REQ) {
  const part = todo.slice(i, i + PER_REQ);
  const id = `g${i / PER_REQ}`;
  index[id] = part;
  requests.push({
    custom_id: id,
    params: {
      model: MODEL,
      max_tokens: 32000,
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: JSON.stringify({ items: part.map((g, j) => ({ i: j, en: g })) }) }],
    },
  });
}
const PROXY = process.env.TRANSLATE_PROXY;
const ph = () => ({ "x-admin-token": process.env.TRANSLATE_TOKEN || "", "content-type": "application/json" });
const pj = async (r) => {
  if (!r.ok) throw new Error(`proxy ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r.json();
};
const sdk = PROXY ? null : new Anthropic();
const api = {
  create: (b) => (PROXY ? fetch(PROXY, { method: "POST", headers: ph(), body: JSON.stringify(b) }).then(pj) : sdk.messages.batches.create(b)),
  retrieve: (id) => (PROXY ? fetch(`${PROXY}?id=${id}`, { headers: ph() }).then(pj) : sdk.messages.batches.retrieve(id)),
  results: async function* (id) {
    if (!PROXY) {
      for await (const r of await sdk.messages.batches.results(id)) yield r;
      return;
    }
    const r = await fetch(`${PROXY}?id=${id}&results=1`, { headers: ph() });
    if (!r.ok) throw new Error(`proxy ${r.status}`);
    for (const line of (await r.text()).split("\n")) if (line.trim()) yield JSON.parse(line);
  },
};
let state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, "utf8")) : null;
if (!state) {
  const batch = await api.create({ requests });
  state = { batchId: batch.id, index };
  fs.mkdirSync(path.dirname(STATE), { recursive: true });
  fs.writeFileSync(STATE, JSON.stringify(state));
  console.log(`lote enviado: ${batch.id} (${requests.length} pedidos)`);
} else console.log(`retomando lote ${state.batchId}`);
for (;;) {
  const b = await api.retrieve(state.batchId);
  if (b.processing_status === "ended") break;
  console.log(`${b.processing_status}: ${b.request_counts.processing} em processamento, ${b.request_counts.succeeded} prontos`);
  await new Promise((r) => setTimeout(r, 60_000));
}
let ok = 0;
const failed = [];
for await (const r of api.results(state.batchId)) {
  const part = state.index[r.custom_id];
  if (r.result.type !== "succeeded") {
    failed.push(`${r.custom_id}: ${r.result.type}`);
    continue;
  }
  const msg = r.result.message;
  if (msg.stop_reason === "refusal" || msg.stop_reason === "max_tokens") {
    failed.push(`${r.custom_id}: ${msg.stop_reason}`);
    continue;
  }
  try {
    for (const it of JSON.parse(msg.content.find((c) => c.type === "text")?.text || "").items) {
      const en = part?.[it.i];
      if (en && typeof it.pt === "string" && it.pt.trim()) {
        map[en] = it.pt.trim();
        ok++;
      }
    }
  } catch {
    failed.push(`${r.custom_id}: JSON inválido`);
  }
}
fs.writeFileSync(MAP, JSON.stringify(map));
fs.rmSync(STATE, { force: true });
console.log(`${ok} glosas traduzidas; ${failed.length} pedidos com falha${failed.length ? ":\n  " + failed.join("\n  ") : ""}`);
build();
