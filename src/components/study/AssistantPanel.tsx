"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BOOK_BY_ID, formatPassage, osisToLabel, passageHref } from "@/lib/books";
import { getCommentary, getConfDoc, getConfIdx, getLex, getOrig, getText, getXrefs, type CommentaryChapter } from "@/lib/data";
import { BOOK_CONTEXT, episodesFor } from "@/data/context";
import { toWords } from "@/lib/words";
import { KnoxAvatar } from "@/components/Brand";
import { IconCopy, IconShare, IconCheck } from "@/components/Icons";
import { newId, saveConversation, type Conversation, type KnoxMode, type KnoxMsg as Msg } from "@/lib/knox";
import { parseGreekMorph, parseHebrewMorph } from "@/lib/morph";

type Source = { id: string; label: string; text: string; href?: string };

function stripHtml(s: string) {
  return s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

async function buildSources(bookId: string, chapter: number, vStart: number, vEnd: number): Promise<Source[]> {
  const book = BOOK_BY_ID[bookId];
  const out: Source[] = [];
  const base = passageHref({ book, chapter, vStart, vEnd });
  const tab = (a: string) => `${base}${base.includes("?") ? "&" : "?"}aba=${a}`;
  let href = base;
  const add = (label: string, text: string) => text.trim() && out.push({ id: `S${out.length + 1}`, label, text: text.trim(), href });
  const range = (arr: string[] | undefined) =>
    Array.from({ length: vEnd - vStart + 1 }, (_, i) => `${vStart + i}. ${(arr?.[vStart + i - 1] || "").replace(/[[\]‹›¶]/g, "")}`).join("\n");
  const [bl, kjv, orig] = await Promise.all([getText("blivre", bookId), getText("kjv", bookId), getOrig(bookId, chapter).catch(() => null)]);
  add(`${formatPassage({ book, chapter, vStart, vEnd })} — Bíblia Livre`, range(bl[chapter - 1]));
  add(`${formatPassage({ book, chapter, vStart, vEnd })} — King James Version`, range(kjv[chapter - 1]));
  const strongs = new Set<string>();
  href = tab("original");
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
  href = tab("contexto");
  const ctx = BOOK_CONTEXT[bookId];
  if (ctx)
    add(
      `Contexto histórico de ${book.pt} (conteúdo do app)`,
      `Autor: ${ctx.autor}\nData: ${ctx.data}\nDestinatários: ${ctx.destinatarios}\nCenário: ${ctx.cenario}\nContexto: ${ctx.contexto}\nPropósito: ${ctx.proposito}\nLeitura reformada: ${ctx.cristo}`,
    );
  for (const e of episodesFor(bookId, chapter)) add(`Episódio: ${e.title} (${e.data})`, e.texto);
  // comentários
  href = tab("comentarios");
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
      href = `/confissoes/${doc}#s-${k}`;
      if (s) add(`${d.title} ${s.label} (cita o v. ${v})`, (s.q ? `${s.q} ${s.a}` : s.text || "").replace(/\[\d+\]/g, ""));
    }
  }
  // referências cruzadas
  const x = await getXrefs(bookId);
  const refs = new Map<string, number>();
  for (let v = vStart; v <= vEnd; v++) for (const [r, n] of x[`${chapter}:${v}`] || []) refs.set(r, (refs.get(r) || 0) + n);
  const top = [...refs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([r]) => r);
  href = tab("referencias");
  if (top.length) add("Referências cruzadas mais relevantes (OpenBible/TSK)", top.join("; "));
  return out;
}

/** Sugestões de pergunta próprias da passagem: a palavra mais rara do trecho, as confissões que a citam, a referência cruzada mais forte… */
async function passageSuggestions(bookId: string, chapter: number, vStart: number, vEnd: number): Promise<string[]> {
  const book = BOOK_BY_ID[bookId];
  const passage = formatPassage({ book, chapter, vStart, vEnd });
  const out: string[] = [];
  try {
    const orig = await getOrig(bookId, chapter);
    const ws: { w: ReturnType<typeof toWords>[number] }[] = [];
    for (let v = vStart; v <= Math.min(vEnd, vStart + 4); v++) for (const w of toWords(orig.lang, orig.v[v] || [])) if (w.strong && (w.lang === "he" || w.inNA)) ws.push({ w });
    const uniq = [...new Map(ws.map((x) => [x.w.strong, x.w])).values()].slice(0, 14);
    const lex = await Promise.all(uniq.map((w) => getLex(w.strong).then((l) => ({ w, l }))));
    const rare = lex.filter((x) => x.l && x.l.entry.n >= 2 && x.l.entry.n < 1500 && !/^(Art|Prep|Conj|Prt)/i.test(x.l.entry.m)).sort((a, b) => a.l!.entry.n - b.l!.entry.n)[0];
    if (rare) out.push(`O que significa ${rare.l!.entry.l} (${rare.l!.entry.t}) em ${passage}?`);
  } catch {}
  out.push(`Explique ${passage} de forma simples.`);
  const conf = await getConfIdx(bookId);
  let nConf = 0;
  for (let v = vStart; v <= vEnd; v++) nConf += (conf[`${chapter}:${v}`] || []).length;
  if (nConf) out.push(`O que as confissões reformadas ensinam a partir de ${passage}?`);
  const x = await getXrefs(bookId);
  const top = (x[`${chapter}:${vStart}`] || []).sort((a, b) => b[1] - a[1])[0];
  if (top) out.push(`Como ${passage} se liga a ${osisToLabel(top[0]).label}?`);
  if (BOOK_CONTEXT[bookId]) out.push(`Quem escreveu ${book.pt}, quando e por quê?`);
  out.push(`Como Calvino e Matthew Henry explicam ${passage}?`);
  return out.slice(0, 5);
}

const MODES: { id: KnoxMode; t: string; d: string }[] = [
  { id: "normal", t: "Padrão", d: "equilíbrio entre clareza e detalhe" },
  { id: "simples", t: "Explique simples", d: "linguagem do dia a dia, sem termos técnicos" },
  { id: "aprofundar", t: "Aprofundar (grego e hebraico)", d: "morfologia, léxicos e comentários em detalhe" },
];

const citeIds = (t: string) => [...new Set([...t.matchAll(/S\d+/g)].map((m) => m[0]))];

function plainText(text: string, sources: Source[] | null, passage: string) {
  const ids = [...new Set([...text.matchAll(/\[(S\d+(?:\s*,\s*S\d+)*)\]/g)].flatMap((m) => m[1].split(/\s*,\s*/)))];
  const body = text.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/^#{1,4}\s+/gm, "").trim();
  const fontes = ids.map((id) => `[${id}] ${sources?.find((s) => s.id === id)?.label || id}`).join("\n");
  return `Knox — ${passage}\n\n${body}${fontes ? `\n\nFontes:\n${fontes}` : ""}\n\nSolo Estudando · soloestudando.com (resposta gerada por IA; confira as fontes)`;
}

export function AssistantPanel({
  bookId,
  chapter,
  vStart,
  vEnd,
  initialQuestion,
  conversation,
}: {
  bookId: string;
  chapter: number;
  vStart: number;
  vEnd: number;
  initialQuestion?: string;
  conversation?: Conversation | null;
}) {
  const book = BOOK_BY_ID[bookId];
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>(conversation?.messages || []);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<KnoxMode>(conversation?.mode || "normal");
  const [sources, setSources] = useState<Source[] | null>(null);
  const [sugs, setSugs] = useState<string[] | null>(null);
  const [copied, setCopied] = useState<number | null>(null);
  const convId = useRef(conversation?.id || "");
  const passage = formatPassage({ book, chapter, vStart, vEnd });
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/assistente").then((r) => r.json()).then((d) => setEnabled(d.enabled)).catch(() => setEnabled(false));
  }, []);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // trocou de passagem: começa outra conversa
    setMsgs([]);
    setSources(null);
    convId.current = "";
  }, [passage]);
  useEffect(() => {
    setSugs(null);
    passageSuggestions(bookId, chapter, vStart, vEnd).then(setSugs).catch(() => setSugs([]));
  }, [bookId, chapter, vStart, vEnd]);
  useEffect(() => {
    if (msgs.length) end.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [msgs.length]);
  // pergunta vinda da home ou do Estudo do dia: envia uma vez, assim que o assistente estiver ativo
  const asked = useRef("");
  useEffect(() => {
    if (enabled && initialQuestion && !conversation && asked.current !== `${passage}|${initialQuestion}`) {
      asked.current = `${passage}|${initialQuestion}`;
      ask(initialQuestion);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, initialQuestion, passage]);
  // conversas antigas: monta as fontes para os links [S#] funcionarem
  useEffect(() => {
    if (conversation?.messages.length && !sources) buildSources(bookId, chapter, vStart, vEnd).then(setSources).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversation]);

  async function ask(question: string) {
    if (!question.trim() || busy) return;
    setBusy(true);
    setQ("");
    const history = msgs;
    const withQ: Msg[] = [...history, { role: "user", content: question }];
    setMsgs([...withQ, { role: "assistant", content: "" }]);
    let acc = "";
    try {
      const src = sources ?? (await buildSources(bookId, chapter, vStart, vEnd));
      setSources(src);
      const r = await fetch("/api/assistente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passage, question, mode, sources: src.map(({ id, label, text }) => ({ id, label, text })), history }),
      });
      if (!r.ok || !r.body) {
        const e = await r.json().catch(() => ({ error: `Erro ${r.status}` }));
        throw new Error(e.error);
      }
      const reader = r.body.getReader();
      const dec = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMsgs([...withQ, { role: "assistant", content: acc }]);
      }
      // guarda a conversa (aparelho e, com login, a conta)
      if (!convId.current) convId.current = newId();
      saveConversation({
        id: convId.current,
        passage,
        book: bookId,
        chapter,
        v_start: vStart,
        v_end: vEnd,
        title: (withQ.find((m) => m.role === "user")?.content || question).slice(0, 90),
        mode,
        messages: [...withQ, { role: "assistant", content: acc }],
        updated_at: new Date().toISOString(),
      });
    } catch (e) {
      setMsgs([...withQ, { role: "assistant", content: `⚠️ ${(e as Error).message}` }]);
    } finally {
      setBusy(false);
    }
  }

  async function copy(i: number) {
    try {
      await navigator.clipboard.writeText(plainText(msgs[i].content, sources, passage));
      setCopied(i);
      setTimeout(() => setCopied(null), 1800);
    } catch {}
  }
  async function share(i: number) {
    const text = plainText(msgs[i].content, sources, passage);
    const url = `${location.origin}/assistente?ref=${encodeURIComponent(passage)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `Knox · ${passage}`, text, url });
        return;
      } catch {
        return;
      }
    }
    await copy(i);
  }

  const srcById = useMemo(() => new Map((sources || []).map((s) => [s.id, s])), [sources]);

  if (enabled === null) return <p className="text-sm text-muted">Verificando…</p>;
  if (!enabled)
    return (
      <div className="space-y-2 text-sm">
        <p>
          O assistente de estudo usa o Claude (Anthropic) e está <b>desativado</b> porque a variável <code>ANTHROPIC_API_KEY</code> não foi definida no
          servidor.
        </p>
        <p className="text-muted">
          Para ativar no app publicado (Cloudflare): <code>npx wrangler secret put ANTHROPIC_API_KEY</code>. Em desenvolvimento local: <code>.env.local</code> com <code>ANTHROPIC_API_KEY=…</code>.
        </p>
      </div>
    );

  // citação [S3] ou [S3, S5] → chips que levam à fonte no app
  const linkCites = (t: string, k: string) =>
    t.split(/(\[S\d+(?:\s*,\s*S\d+)*\])/g).map((p, i) =>
      /^\[S\d+/.test(p) ? (
        <span key={`${k}c${i}`} className="whitespace-nowrap">
          {p
            .slice(1, -1)
            .split(/\s*,\s*/)
            .map((id) => {
              const s = srcById.get(id);
              return s?.href ? (
                <Link key={id} href={s.href} title={s.label} className="mx-0.5 rounded-md bg-accent-soft px-1.5 py-0.5 align-[1px] font-sans text-[11px] font-semibold text-accent no-underline hover:bg-accent hover:text-bg">
                  {id}
                </Link>
              ) : (
                <span key={id} title={s?.label} className="mx-0.5 rounded-md bg-accent-soft px-1.5 py-0.5 font-sans text-[11px] text-accent">
                  {id}
                </span>
              );
            })}
        </span>
      ) : (
        <span key={`${k}t${i}`}>{p}</span>
      ),
    );
  const inline = (t: string, k: string) =>
    t.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((seg, j) =>
      seg.startsWith("**") && seg.endsWith("**") && seg.length > 4 ? (
        <b key={`${k}b${j}`}>{linkCites(seg.slice(2, -2), `${k}b${j}`)}</b>
      ) : seg.startsWith("*") && seg.endsWith("*") && seg.length > 2 ? (
        <i key={`${k}i${j}`}>{linkCites(seg.slice(1, -1), `${k}i${j}`)}</i>
      ) : (
        <span key={`${k}s${j}`}>{linkCites(seg, `${k}s${j}`)}</span>
      ),
    );
  // markdown simples: títulos curtos, listas, citações (>), **negrito**, *itálico* e [S#]
  const md = (text: string) => {
    const out: React.ReactNode[] = [];
    let list: React.ReactNode[] = [];
    let ordered = false;
    const flush = () => {
      if (!list.length) return;
      out.push(ordered ? <ol key={`l${out.length}`} className="my-1.5 list-decimal space-y-1 pl-5">{list}</ol> : <ul key={`l${out.length}`} className="my-1.5 list-disc space-y-1 pl-5 marker:text-accent">{list}</ul>);
      list = [];
    };
    text.split("\n").forEach((line, i) => {
      const h = line.match(/^#{1,4}\s+(.*)/);
      const li = line.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)/);
      const bq = line.match(/^\s*>\s?(.*)/);
      if (h) {
        flush();
        out.push(
          <h4 key={i} className="mb-1 mt-4 font-serif text-[1.05rem] font-extrabold tracking-tight text-ink first:mt-0">
            {inline(h[1].replace(/\*\*/g, ""), `h${i}`)}
          </h4>,
        );
      } else if (li) {
        if (list.length && ordered !== !!li[1]) flush();
        ordered = !!li[1];
        list.push(<li key={i}>{inline(li[2], `li${i}`)}</li>);
      } else if (bq) {
        flush();
        out.push(
          <blockquote key={i} className="my-2 border-l-4 border-gold/70 bg-bg/60 py-1 pl-3 italic">
            {inline(bq[1], `q${i}`)}
          </blockquote>,
        );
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

  const last = msgs.length - 1;
  return (
    <div className="flex h-full flex-col gap-3 text-sm">
      {/* modo da resposta */}
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Modo da resposta">
        {MODES.map((m) => (
          <button
            key={m.id}
            role="radio"
            aria-checked={mode === m.id}
            title={m.d}
            onClick={() => setMode(m.id)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${mode === m.id ? "border-accent bg-accent text-bg" : "border-line text-muted hover:border-accent hover:text-accent"}`}
          >
            {m.t}
          </button>
        ))}
      </div>

      {msgs.length === 0 && (
        <div className="rise space-y-3">
          <div className="flex items-end gap-2">
            <KnoxAvatar mood="saudacao" size={56} animate />
            <p className="rounded-2xl rounded-bl-sm bg-accent-soft/70 px-3 py-2">
              Olá! Vamos estudar <b>{passage}</b>? Escolha uma pergunta ou escreva a sua. Respondo só com o material do app e mostro de onde veio cada coisa.
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            {(sugs || []).map((s) => (
              <button key={s} onClick={() => ask(s)} className="rounded-xl border border-line bg-panel px-3 py-2 text-left hover:border-accent hover:text-accent">
                {s}
              </button>
            ))}
            {!sugs && <span className="h-20 animate-pulse rounded-xl bg-accent-soft/50" />}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="ml-8 rounded-2xl rounded-tr-sm bg-accent-soft p-3">
              {m.content}
            </div>
          ) : (
            <div key={i} className="flex gap-2">
              <KnoxAvatar
                mood={busy && i === last ? (m.content ? "respondendo" : "pensando") : "explicando"}
                animate={busy && i === last}
                size={40}
                className="mt-1"
              />
              <div className="min-w-0 flex-1">
                <div className="rounded-2xl rounded-tl-sm border border-line bg-panel px-3.5 py-2.5 font-reading !text-[0.95rem] leading-relaxed">
                  {m.content ? md(m.content) : <span className="font-sans text-muted">Knox está lendo o material…</span>}
                </div>
                {m.content && !m.content.startsWith("⚠️") && !(busy && i === last) && (
                  <>
                    {(() => {
                      const ids = citeIds(m.content.match(/\[S\d+(?:\s*,\s*S\d+)*\]/g)?.join(" ") || "").filter((id) => srcById.has(id));
                      return ids.length ? (
                        <details className="mt-1.5 text-xs text-muted">
                          <summary className="cursor-pointer select-none">Fontes desta resposta ({ids.length})</summary>
                          <ul className="mt-1 space-y-0.5">
                            {ids.map((id) => {
                              const s = srcById.get(id)!;
                              return (
                                <li key={id}>
                                  <b>{id}</b>{" "}
                                  {s.href ? (
                                    <Link href={s.href} className="text-accent hover:underline">
                                      {s.label}
                                    </Link>
                                  ) : (
                                    s.label
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        </details>
                      ) : null;
                    })()}
                    <div className="mt-1.5 flex gap-1.5">
                      <button onClick={() => copy(i)} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs text-muted hover:border-accent hover:text-accent">
                        {copied === i ? <IconCheck className="h-3.5 w-3.5" /> : <IconCopy className="h-3.5 w-3.5" />} {copied === i ? "Copiado" : "Copiar"}
                      </button>
                      <button onClick={() => share(i)} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs text-muted hover:border-accent hover:text-accent">
                        <IconShare className="h-3.5 w-3.5" /> Compartilhar
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ),
        )}
        <div ref={end} />
      </div>

      {msgs.length > 0 && !busy && sugs && (
        <div className="flex flex-wrap gap-1.5">
          {sugs
            .filter((s) => !msgs.some((m) => m.content === s))
            .slice(0, 3)
            .map((s) => (
              <button key={s} onClick={() => ask(s)} className="rounded-full border border-line px-2.5 py-1 text-left text-xs hover:border-accent hover:text-accent">
                {s}
              </button>
            ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(q);
        }}
        className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 flex gap-2 bg-panel py-1 xl:bottom-0"
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} disabled={busy} placeholder={`Pergunte sobre ${passage}…`} className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-3 py-2.5 text-base" aria-label="Sua pergunta" />
        <button disabled={busy} className="shrink-0 rounded-xl bg-ember px-4 py-2.5 font-semibold text-white disabled:opacity-50">
          {busy ? "…" : "Enviar"}
        </button>
      </form>
      <p className="text-[11px] text-muted">Gerado por IA a partir do material do app (texto, original, léxicos, contexto, comentários e confissões). Pode errar: confira as fontes.</p>
    </div>
  );
}
