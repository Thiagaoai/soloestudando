"use client";
import { useEffect, useRef, useState } from "react";
import { BOOK_BY_ID, formatPassage } from "@/lib/books";
import { getCommentary, getConfDoc, getConfIdx, getLex, getOrig, getText, getXrefs, type CommentaryChapter } from "@/lib/data";
import { BOOK_CONTEXT, episodesFor } from "@/data/context";
import { toWords } from "@/lib/words";
import { KnoxAvatar } from "@/components/Brand";
import { parseGreekMorph, parseHebrewMorph } from "@/lib/morph";

type Source = { id: string; label: string; text: string };
type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "O que este texto significa no contexto original?",
  "Explique as palavras-chave no hebraico/grego.",
  "Como Calvino e as confissões reformadas leem esta passagem?",
  "Quais objeções comuns a esta passagem e como responder?",
];

function stripHtml(s: string) {
  return s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

async function buildSources(bookId: string, chapter: number, vStart: number, vEnd: number): Promise<Source[]> {
  const book = BOOK_BY_ID[bookId];
  const out: Source[] = [];
  const add = (label: string, text: string) => text.trim() && out.push({ id: `S${out.length + 1}`, label, text: text.trim() });
  const range = (arr: string[] | undefined) =>
    Array.from({ length: vEnd - vStart + 1 }, (_, i) => `${vStart + i}. ${(arr?.[vStart + i - 1] || "").replace(/[[\]‹›¶]/g, "")}`).join("\n");
  const [bl, kjv, orig] = await Promise.all([getText("blivre", bookId), getText("kjv", bookId), getOrig(bookId, chapter).catch(() => null)]);
  add(`${formatPassage({ book, chapter, vStart, vEnd })} — Bíblia Livre`, range(bl[chapter - 1]));
  add(`${formatPassage({ book, chapter, vStart, vEnd })} — King James Version`, range(kjv[chapter - 1]));
  const strongs = new Set<string>();
  if (orig) {
    const lines: string[] = [];
    for (let v = vStart; v <= vEnd; v++) {
      const ws = toWords(orig.lang, orig.v[v] || []).filter((w) => w.lang === "he" || w.inNA);
      lines.push(
        `v. ${v}: ` +
          ws
            .map((w) => {
              const m = w.lang === "he" ? parseHebrewMorph(w.morph).summary : parseGreekMorph(w.morph).summary;
              if (w.strong) strongs.add(w.strong);
              return `${w.text} (${w.translit}; ${w.strong}; ${w.morph} = ${m}; "${w.gloss}")`;
            })
            .join(" | "),
      );
      const variants = (orig.v[v] ? toWords(orig.lang, orig.v[v]) : []).filter((w) => w.lang === "gr" && w.differs);
      if (variants.length) lines.push(`  variantes TR × crítico no v. ${v}: ${variants.map((w) => `${w.text} [${w.type}${w.variant ? `: ${w.variant}` : ""}]`).join("; ")}`);
    }
    add(`Texto original (${orig.lang === "he" ? "hebraico WLC, TAHOT" : "grego NA28/TR, TAGNT"}) com morfologia`, lines.join("\n"));
  }
  // léxico das palavras de conteúdo
  const lexLines: string[] = [];
  for (const s of [...strongs].slice(0, 30)) {
    const l = await getLex(s);
    if (!l || l.entry.n > 4000) continue; // pula artigos, conjunções e partículas muito frequentes
    const e = l.entry;
    lexLines.push(
      `${l.key} ${e.l} (${e.t}): glosa "${e.g}"; ${e.n} ocorrências` +
        (e.s ? `; Strong: ${e.s.def}; KJV: ${e.s.kjv}` : "") +
        (e.dod ? `; Dodson: ${e.dod[1]}` : "") +
        (e.sr ? `; traduções no contexto: ${e.sr.slice(0, 6).map(([g, n]) => `${g} (${n})`).join(", ")}` : "") +
        (e.d ? `; Abbott-Smith: ${stripHtml(e.d).slice(0, 700)}` : "") +
        (e.bdb ? `; BDB: ${stripHtml(e.bdb).slice(0, 700)}` : ""),
    );
  }
  add("Léxico (Strong, Abbott-Smith, BDB, Dodson; STEPBible)", lexLines.join("\n"));
  const ctx = BOOK_CONTEXT[bookId];
  if (ctx)
    add(
      `Contexto histórico de ${book.pt} (conteúdo do app)`,
      `Autor: ${ctx.autor}\nData: ${ctx.data}\nDestinatários: ${ctx.destinatarios}\nCenário: ${ctx.cenario}\nContexto: ${ctx.contexto}\nPropósito: ${ctx.proposito}\nLeitura reformada: ${ctx.cristo}`,
    );
  for (const e of episodesFor(bookId, chapter)) add(`Episódio: ${e.title} (${e.data})`, e.texto);
  // comentários
  const comm: [string, string][] = [["john-calvin", "João Calvino, Comentários"], ["matthew-henry", "Matthew Henry, Comentário"], ["john-gill", "John Gill, Exposição"]];
  const results = await Promise.all(comm.map(([id]) => getCommentary(id, bookId, chapter)));
  results.forEach((c: CommentaryChapter | null, i) => {
    if (!c) return;
    const entries = c.content.filter((e) => e.type === "verse");
    const picked = entries.filter((e, k) => e.number <= vEnd && (entries[k + 1]?.number ?? 999) - 1 >= vStart);
    const text = picked.map((e) => `[v. ${e.number}] ${e.content.map((x) => (typeof x === "string" ? x : x.text || "")).join(" ")}`).join("\n\n");
    add(`${comm[i][1]} sobre ${book.abbr} ${chapter} (inglês)`, text.length > 9000 ? text.slice(0, 9000) + " […trecho]" : text);
  });
  // confissões
  const idx = await getConfIdx(bookId);
  const seen = new Set<string>();
  for (let v = vStart; v <= vEnd; v++) {
    for (const [doc, k] of idx[`${chapter}:${v}`] || []) {
      if (seen.has(doc + k) || seen.size >= 10) continue;
      seen.add(doc + k);
      const d = await getConfDoc(doc);
      const s = d.sections.find((x) => x.k === k);
      if (s) add(`${d.title} ${s.label} (cita o v. ${v})`, (s.q ? `${s.q} ${s.a}` : s.text || "").replace(/\[\d+\]/g, ""));
    }
  }
  // referências cruzadas
  const x = await getXrefs(bookId);
  const refs = new Map<string, number>();
  for (let v = vStart; v <= vEnd; v++) for (const [r, n] of x[`${chapter}:${v}`] || []) refs.set(r, (refs.get(r) || 0) + n);
  const top = [...refs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([r]) => r);
  if (top.length) add("Referências cruzadas mais relevantes (OpenBible/TSK)", top.join("; "));
  return out;
}

export function AssistantPanel({ bookId, chapter, vStart, vEnd, initialQuestion }: { bookId: string; chapter: number; vStart: number; vEnd: number; initialQuestion?: string }) {
  const book = BOOK_BY_ID[bookId];
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [sources, setSources] = useState<Source[] | null>(null);
  const passage = formatPassage({ book, chapter, vStart, vEnd });
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/assistente").then((r) => r.json()).then((d) => setEnabled(d.enabled)).catch(() => setEnabled(false));
  }, []);
  useEffect(() => {
    setMsgs([]);
    setSources(null);
  }, [passage]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [msgs]);
  // pergunta vinda da home ou do Estudo do dia: envia uma vez, assim que o assistente estiver ativo
  const asked = useRef("");
  useEffect(() => {
    if (enabled && initialQuestion && asked.current !== `${passage}|${initialQuestion}`) {
      asked.current = `${passage}|${initialQuestion}`;
      ask(initialQuestion);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, initialQuestion, passage]);

  async function ask(question: string) {
    if (!question.trim() || busy) return;
    setBusy(true);
    setQ("");
    const history = msgs;
    setMsgs([...history, { role: "user", content: question }, { role: "assistant", content: "" }]);
    try {
      const src = sources ?? (await buildSources(bookId, chapter, vStart, vEnd));
      setSources(src);
      const r = await fetch("/api/assistente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passage, question, sources: src, history }),
      });
      if (!r.ok || !r.body) {
        const e = await r.json().catch(() => ({ error: `Erro ${r.status}` }));
        throw new Error(e.error);
      }
      const reader = r.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: acc }]);
      }
    } catch (e) {
      setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: `⚠️ ${(e as Error).message}` }]);
    } finally {
      setBusy(false);
    }
  }

  if (enabled === null) return <p className="text-sm text-muted">Verificando…</p>;
  if (!enabled)
    return (
      <div className="space-y-2 text-sm">
        <p>
          O assistente de estudo usa o Claude (Anthropic) e está <b>desativado</b> porque a variável <code>ANTHROPIC_API_KEY</code> não foi definida no
          servidor.
        </p>
        <p className="text-muted">
          Para ativar no app publicado (Cloudflare): <code>npx wrangler secret put ANTHROPIC_API_KEY</code>. Em desenvolvimento local: <code>.env.local</code> com <code>ANTHROPIC_API_KEY=…</code>. O assistente
          responde apenas com base no texto, original, léxico, contexto, comentários e confissões carregados, citando cada fonte.
        </p>
      </div>
    );

  const linkCites = (t: string) =>
    t.split(/(\[S\d+(?:\s*,\s*S\d+)*\])/g).map((p, i) =>
      /^\[S\d+/.test(p) ? (
        <span key={i} className="cursor-help rounded bg-accent-soft px-1 text-[11px] text-accent" title={p.slice(1, -1).split(/\s*,\s*/).map((id) => sources?.find((s) => s.id === id)?.label || id).join(" · ")}>
          {p}
        </span>
      ) : (
        <span key={i}>{p}</span>
      ),
    );

  // markdown simples da resposta: títulos, listas, **negrito**, *itálico* e citações [S#]
  const inline = (t: string, k: string) =>
    t.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((seg, j) =>
      seg.startsWith("**") && seg.endsWith("**") && seg.length > 4 ? (
        <b key={`${k}b${j}`}>{linkCites(seg.slice(2, -2))}</b>
      ) : seg.startsWith("*") && seg.endsWith("*") && seg.length > 2 ? (
        <i key={`${k}i${j}`}>{linkCites(seg.slice(1, -1))}</i>
      ) : (
        <span key={`${k}s${j}`}>{linkCites(seg)}</span>
      ),
    );
  const md = (text: string) => {
    const out: React.ReactNode[] = [];
    let list: React.ReactNode[] = [];
    let ordered = false;
    const flush = () => {
      if (!list.length) return;
      out.push(ordered ? <ol key={`l${out.length}`} className="my-1 list-decimal space-y-1 pl-5">{list}</ol> : <ul key={`l${out.length}`} className="my-1 list-disc space-y-1 pl-5">{list}</ul>);
      list = [];
    };
    text.split("\n").forEach((line, i) => {
      const h = line.match(/^#{1,4}\s+(.*)/);
      const li = line.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)/);
      if (h) {
        flush();
        out.push(<p key={i} className="mt-3 font-sans text-sm font-semibold text-ink">{inline(h[1], `h${i}`)}</p>);
      } else if (li) {
        if (list.length && ordered !== !!li[1]) flush();
        ordered = !!li[1];
        list.push(<li key={i}>{inline(li[2], `li${i}`)}</li>);
      } else if (!line.trim()) {
        flush();
      } else {
        flush();
        out.push(<p key={i} className="my-1.5">{inline(line, `p${i}`)}</p>);
      }
    });
    flush();
    return out;
  };

  return (
    <div className="flex h-full flex-col gap-3 text-sm">
      <p className="text-xs text-muted">
        Pergunte sobre <b className="text-ink">{passage}</b>. As respostas usam somente o material deste estudo e citam as fontes [S#] (passe o mouse
        para ver qual). Gerado por IA — confira sempre com o texto.
      </p>
      {msgs.length === 0 && (
        <div className="flex flex-wrap gap-1">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => ask(s)} className="rounded-full border border-line px-2.5 py-1 text-xs hover:border-accent">
              {s}
            </button>
          ))}
        </div>
      )}
      <div className="space-y-3">
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "ml-8 rounded-2xl rounded-tr-sm bg-accent-soft p-2.5" : "flex gap-2"}>
            {m.role === "assistant" ? (
              <>
                <KnoxAvatar mood={busy && i === msgs.length - 1 ? "pensando" : "respondendo"} size={36} className="mt-1" />
                <div className="min-w-0 flex-1 font-reading !text-[0.95rem]">{m.content ? md(m.content) : <span className="text-muted">Knox está lendo o material…</span>}</div>
              </>
            ) : (
              m.content
            )}
          </div>
        ))}
        <div ref={end} />
      </div>
      {sources && (
        <details className="text-xs text-muted">
          <summary className="cursor-pointer">Fontes enviadas ({sources.length})</summary>
          <ul className="mt-1 space-y-0.5">
            {sources.map((s) => (
              <li key={s.id}>
                <b>{s.id}</b> {s.label}
              </li>
            ))}
          </ul>
        </details>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(q);
        }}
        className="flex gap-2"
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} disabled={busy} placeholder="Sua pergunta…" className="min-w-0 flex-1 rounded border border-line bg-bg px-2 py-1.5" />
        <button disabled={busy} className="rounded bg-accent px-3 py-1.5 text-bg disabled:opacity-50">
          {busy ? "…" : "Enviar"}
        </button>
      </form>
    </div>
  );
}
