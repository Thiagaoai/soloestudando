// Página de um "Estudo do dia" (renderizada no build a partir de public/data/devocional/AAAA-MM-DD.json).
import Link from "next/link";
import { IconMusic } from "./Icons";
import { MusicPlayer } from "./MusicPlayer";
import { Illustration } from "./Illustration";
import { seriesImage } from "@/lib/images";
import { KnoxAvatar } from "./Brand";
import { ReviewBadge } from "./ReviewBadge";
import { DoneButton, DoneChip, ReadProgress } from "./DevotionalClient";
import { DEV_INDEX, fmtDate, fmtShort, type Devocional } from "@/lib/devocional-data";

function Part({ n, title, min, id, children }: { n: number; title: string; min: number; id: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-16 rounded-2xl border border-line bg-panel p-4 shadow-sm sm:p-6">
      <header className="mb-3 flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ember font-serif text-base font-extrabold text-white">{n}</span>
        <h2 className="flex-1 font-serif text-xl font-extrabold leading-tight tracking-tight">{title}</h2>
        <span className="shrink-0 rounded-full border border-line px-2 py-0.5 text-xs text-muted">{min} min</span>
      </header>
      {children}
    </section>
  );
}

function Sources({ items }: { items: string[] }) {
  return (
    <details className="mt-4 rounded-lg bg-bg/60 px-3 py-2 text-xs text-muted">
      <summary className="cursor-pointer select-none font-medium">Fontes</summary>
      <ul className="mt-1 list-disc space-y-0.5 pl-4">
        {items.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
    </details>
  );
}

function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
      {children} →
    </Link>
  );
}

/** Música do dia: logo depois do devocional. Sem indicação conferida, mostra uma busca no YouTube pelo tema (e diz que é busca). */
function MusicBlock({ d }: { d: Devocional }) {
  const m = d.musica;
  return (
    <section id="musica" className="scroll-mt-16 rounded-2xl border border-gold/50 bg-panel p-4 shadow-sm sm:p-6">
      <h2 className="flex items-center gap-2 font-serif text-xl font-extrabold tracking-tight">
        <IconMusic className="h-5 w-5 text-gold" /> Música do dia
      </h2>
      {m ? (
        <>
          <MusicPlayer url={m.url} titulo={m.titulo} artista={m.artista} />
          <p className="mt-3 font-semibold leading-snug">
            {m.titulo} <span className="font-normal text-muted">— {m.artista}</span>
          </p>
          <p className="text-xs text-muted">{[m.ano, m.album, m.lingua].filter(Boolean).join(" · ")}</p>
          <p className="mt-1.5 text-sm">
            <b>Por que combina com o estudo:</b> {m.tema}
          </p>
          <a
            href={m.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
          >
            Abrir no app do {m.plataforma.split(" ")[0]} ↗
          </a>
          {m.alt && (
            <a
              href={m.alt.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-4 mt-2 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
            >
              Também no {m.alt.plataforma} ↗
            </a>
          )}
          <p className="mt-2 text-xs text-muted">Link oficial ({m.plataforma}). A letra não é reproduzida aqui por direitos autorais.</p>
        </>
      ) : (
        <>
          <p className="mt-2 text-sm text-muted">
            Ainda não temos uma indicação conferida para hoje. Esta é só uma busca no YouTube pelo tema do estudo, não uma indicação nossa.
          </p>
          <a
            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`louvor ${d.titulo}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-2 rounded-xl border border-accent px-4 py-2 text-sm font-semibold text-accent hover:bg-accent-soft"
          >
            🔎 Buscar no YouTube: “louvor {d.titulo}”
          </a>
        </>
      )}
    </section>
  );
}

export function DevotionalView({ d }: { d: Devocional }) {
  const i = DEV_INDEX.findIndex((x) => x.date === d.date);
  const prev = DEV_INDEX[i - 1];
  const next = DEV_INDEX[i + 1];
  const P = d.palavra;
  const heb = P.lingua === "hebraico";
  const dates = DEV_INDEX.map((x) => x.date);
  const parts = [
    { id: "leitura", t: "Leitura", m: d.leitura.minutos },
    { id: "palavra", t: "Palavra", m: P.minutos },
    { id: "contexto", t: "Contexto", m: d.contexto.minutos },
    { id: "tradicao", t: "Tradição", m: d.tradicao.minutos },
    { id: "devocional", t: "Devocional", m: d.devocional.minutos },
  ];
  return (
    <main className="mx-auto max-w-2xl px-4 pb-10 pt-5 sm:pt-8">
      <ReadProgress />
      {/* capa: ilustração da série (lugar pronto para a imagem gerada, ver src/lib/images.ts) */}
      <div className="relative overflow-hidden rounded-3xl bg-navy p-5 pt-28 text-[#fbf7f2] shadow-[0_10px_30px_rgba(22,34,58,0.25)] sm:p-7 sm:pt-36">
        <Illustration k={seriesImage(d.serie)} decorative className="absolute inset-0 h-full w-full" />
        <span className="absolute inset-0 bg-gradient-to-t from-[#0b111d] via-[#0b111d]/80 to-[#0b111d]/10" aria-hidden />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.18em] opacity-90">
            <span>Estudo do dia</span>
            <span aria-hidden>·</span>
            <span>{d.serie}</span>
          </div>
          <p className="mt-3 text-sm opacity-90">{fmtDate(d.date)}</p>
          <h1 className="mt-1 font-serif text-3xl font-semibold leading-tight sm:text-4xl">{d.titulo}</h1>
          <p className="mt-2 text-[15px] leading-relaxed opacity-95">{d.tema}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-white/15 px-3 py-1">{d.leitura.rotulo}</span>
            <span className="rounded-full bg-white/15 px-3 py-1">≈ {d.minutos} min</span>
            <DoneChip date={d.date} />
          </div>
        </div>
      </div>

      {d.ligacao && (
        <section className="mt-4 rounded-2xl border border-gold/60 bg-panel p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold">A ligação de hoje</p>
          <h2 className="mt-1 font-serif text-lg font-semibold">{d.ligacao.titulo}</h2>
          <p className="mt-1 leading-relaxed">{d.ligacao.frase}</p>
          <p className="mt-2 text-sm">
            {d.ligacao.de.href ? (
              <Link href={d.ligacao.de.href} className="font-semibold text-accent hover:underline">
                {d.ligacao.de.rotulo}
              </Link>
            ) : (
              <b>{d.ligacao.de.rotulo}</b>
            )}{" "}
            →{" "}
            {d.ligacao.para.href ? (
              <Link href={d.ligacao.para.href} className="font-semibold text-accent hover:underline">
                {d.ligacao.para.rotulo}
              </Link>
            ) : (
              <b>{d.ligacao.para.rotulo}</b>
            )}{" "}
            <span className="text-muted">· {d.ligacao.votos} votos na OpenBible</span>
          </p>
          <p className="mt-1 text-xs text-muted">{d.ligacao.fonte}</p>
        </section>
      )}

      {/* sumário com tempo de cada parte */}
      <nav aria-label="Partes do estudo" className="no-print -mx-4 mt-4 overflow-x-auto px-4 py-1">
        <ol className="flex gap-2 text-sm">
          {parts.map((p, k) => (
            <li key={p.id}>
              <a
                href={`#${p.id}`}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-panel px-3 py-1.5 hover:border-accent"
              >
                <b className="text-accent">{k + 1}</b> {p.t} <span className="text-xs text-muted">{p.m}′</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-4 space-y-4">
        {/* 1. leitura */}
        <Part n={1} id="leitura" title={`Leitura: ${d.leitura.rotulo}`} min={d.leitura.minutos}>
          <div className="font-serif text-[17px] leading-relaxed">
            {d.leitura.texto.map(([v, t]) => (
              <p key={v} className={`mb-2 ${v === d.leitura.foco ? "rounded-md bg-hl/70 px-1.5 py-0.5" : ""}`}>
                <sup className="mr-1 font-sans text-xs font-semibold text-accent">{v}</sup>
                {t}
              </p>
            ))}
          </div>
          {d.leitura.segunda && (
            <div className="mt-4 border-t border-line pt-3">
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">E no Novo Testamento: {d.leitura.segunda.rotulo}</h3>
              <div className="font-serif text-[17px] leading-relaxed">
                {d.leitura.segunda.texto.map(([v, t]) => (
                  <p key={v} className="mb-2">
                    <sup className="mr-1 font-sans text-xs font-semibold text-accent">{v}</sup>
                    {t}
                  </p>
                ))}
              </div>
            </div>
          )}
          <p className="text-xs text-muted">
            Versículo em destaque: {d.leitura.foco} ({d.leitura.rotulo}). Texto da Bíblia Livre.
          </p>
          <div className="flex flex-wrap gap-x-4">
            <MoreLink href={d.leitura.href}>Estudar a passagem no app</MoreLink>
            <MoreLink href={d.leitura.capitulo}>Ler o capítulo inteiro</MoreLink>
            {d.leitura.segunda && <MoreLink href={d.leitura.segunda.href}>Estudar {d.leitura.segunda.rotulo}</MoreLink>}
          </div>
          <Sources items={d.leitura.fontes} />
        </Part>

        {/* 2. palavra */}
        <Part n={2} id="palavra" title="Uma palavra no original" min={P.minutos}>
          <div className="rounded-xl bg-accent-soft/60 p-4 text-center">
            <p className={heb ? "hebrew text-4xl leading-snug" : "greek text-4xl leading-snug"} dir={heb ? "rtl" : "ltr"}>
              {P.lema}
            </p>
            <p className="mt-1 text-lg italic">{P.transliteracao}</p>
            <p className="mt-1 text-sm text-muted">
              {P.lingua} · Strong {P.strong} · {P.ocorrencias} ocorrências
            </p>
          </div>
          <dl className="mt-3 grid grid-cols-[5.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
            <dt className="text-muted">Em {P.rotulo}</dt>
            <dd>
              <span className={heb ? "hebrew text-lg" : "greek text-lg"} dir={heb ? "rtl" : "ltr"}>
                {P.forma}
              </span>{" "}
              <span className="text-muted">
                ({P.transliteracaoForma} — “{P.glosaInterlinear}”)
              </span>
            </dd>
            <dt className="text-muted">Morfologia</dt>
            <dd>
              {P.morfologia.resumo} <code className="text-xs text-muted">{P.morfologia.codigo}</code>
            </dd>
            {P.strongDef && (
              <>
                <dt className="text-muted">Strong</dt>
                <dd>
                  <i>{P.strongDef}</i>
                  {P.derivacao && <span className="text-muted"> ({P.derivacao})</span>}
                </dd>
              </>
            )}
            {P.bdb && (
              <>
                <dt className="text-muted">BDB</dt>
                <dd className="text-muted">{P.bdb}</dd>
              </>
            )}
            {P.abbottSmith && (
              <>
                <dt className="text-muted">Abbott-Smith</dt>
                <dd className="text-muted">{P.abbottSmith}</dd>
              </>
            )}
          </dl>
          <div className="mt-4">
            <h3 className="mb-1 flex flex-wrap items-center gap-2 text-sm font-semibold">
              Sentido <ReviewBadge />
            </h3>
            <p className="leading-relaxed">{P.sentido}</p>
          </div>
          {P.outras.length > 0 && (
            <div className="mt-4">
              <h3 className="mb-1 text-sm font-semibold">A mesma palavra em outros textos</h3>
              <ul className="space-y-2">
                {P.outras.map((o) => (
                  <li key={o.ref} className="rounded-lg border border-line p-2.5 text-sm">
                    {o.href ? (
                      <Link href={o.href} className="font-semibold text-accent hover:underline">
                        {o.rotulo}
                      </Link>
                    ) : (
                      <b>{o.rotulo}</b>
                    )}{" "}
                    <span className="font-serif">{o.texto}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <MoreLink href={P.href}>Estudo completo da palavra</MoreLink>
          <Sources items={P.fontes} />
        </Part>

        {/* 3. contexto */}
        <Part n={3} id="contexto" title="Contexto histórico" min={d.contexto.minutos}>
          <div className="space-y-3">
            {d.contexto.itens.map((it) => (
              <div key={it.rotulo}>
                <h3 className="text-sm font-semibold text-accent">{it.rotulo}</h3>
                <p className="leading-relaxed">{it.texto}</p>
              </div>
            ))}
          </div>
          {(d.contexto.epoca || d.contexto.lugares.length > 0) && (
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              {d.contexto.epoca && (
                <span className="rounded-full border border-line px-3 py-1">
                  Época: <b>{d.contexto.epoca.nome}</b> <span className="text-muted">— {d.contexto.epoca.resumo}</span>
                </span>
              )}
              {d.contexto.lugares.map((l) => (
                <span key={l} className="rounded-full bg-accent-soft px-3 py-1">
                  📍 {l}
                </span>
              ))}
            </div>
          )}
          <p className="mt-3 text-xs text-muted">
            Textos do contexto histórico do app, citados sem alteração. <ReviewBadge />
          </p>
          <MoreLink href={d.contexto.href}>Contexto, mapa e cronologia no app</MoreLink>
          <Sources items={d.contexto.fontes} />
        </Part>

        {/* 4. tradição */}
        <Part n={4} id="tradicao" title="A tradição reformada" min={d.tradicao.minutos}>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">Comentários</h3>
          <div className="space-y-3">
            {d.tradicao.comentarios.map((c, k) => (
              <figure key={k} className="rounded-xl border-l-4 border-gold bg-bg/60 p-3">
                <blockquote className="font-serif text-[16px] leading-relaxed">“{c.pt}”</blockquote>
                <figcaption className="mt-2 text-sm">
                  <b>{c.autor}</b>, sobre{" "}
                  <Link href={c.href} className="text-accent hover:underline">
                    {c.rotulo}
                  </Link>{" "}
                  <span className="text-muted">— {c.obra}</span>
                </figcaption>
                <details className="mt-1 text-xs text-muted">
                  <summary className="cursor-pointer select-none">Original em inglês</summary>
                  <p className="mt-1 italic">“{c.original}”</p>
                </details>
              </figure>
            ))}
          </div>
          {d.tradicao.confissoes.length > 0 && (
            <>
              <h3 className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-muted">Confissões</h3>
              <div className="space-y-3">
                {d.tradicao.confissoes.map((c, k) => (
                  <figure key={k} className="rounded-xl border border-line p-3">
                    <blockquote className="leading-relaxed">{c.pt}</blockquote>
                    <figcaption className="mt-2 text-sm">
                      <Link href={c.href} className="font-semibold text-accent hover:underline">
                        {c.documento} ({c.ano}), {c.secao}
                      </Link>
                    </figcaption>
                    <details className="mt-1 text-xs text-muted">
                      <summary className="cursor-pointer select-none">Original em inglês</summary>
                      <p className="mt-1 italic">
                        {c.pergunta && <>{c.pergunta} </>}
                        {c.original}
                      </p>
                    </details>
                  </figure>
                ))}
              </div>
            </>
          )}
          <p className="mt-3 text-xs text-muted">{d.tradicao.aviso}</p>
          <Sources items={d.tradicao.fontes} />
        </Part>

        {/* 5. devocional */}
        <Part n={5} id="devocional" title="Devocional" min={d.devocional.minutos}>
          <p className="mb-3">
            <ReviewBadge />
          </p>
          <p className="font-serif text-[17px] leading-relaxed">{d.devocional.aplicacao}</p>
          <h3 className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-muted">Para meditar</h3>
          <ol className="space-y-2">
            {d.devocional.perguntas.map((q, k) => (
              <li key={k} className="flex gap-3 rounded-xl bg-accent-soft/50 p-3">
                <b className="font-serif text-accent">{k + 1}</b>
                <span>{q}</span>
              </li>
            ))}
          </ol>
          <h3 className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-muted">Oração</h3>
          <p className="rounded-xl border border-gold/50 bg-bg/60 p-4 font-serif italic leading-relaxed">{d.devocional.oracao}</p>
          <Sources items={[`Apoia-se em: ${d.devocional.apoio.join("; ")}.`, "Texto do projeto, revisão pendente: só afirma o que as partes 1–4 sustentam."]} />
        </Part>

        <MusicBlock d={d} />

        {d.referencias && (
          <section className="rounded-2xl border border-line bg-panel p-4 sm:p-6">
            <h2 className="font-serif text-lg font-semibold">Para ir além: referências cruzadas</h2>
            <ul className="mt-2 space-y-2 text-sm">
              {d.referencias.itens.map((x) => (
                <li key={x.ref}>
                  {x.href ? (
                    <Link href={x.href} className="font-semibold text-accent hover:underline">
                      {x.rotulo}
                    </Link>
                  ) : (
                    <b>{x.rotulo}</b>
                  )}{" "}
                  <span className="font-serif">{x.texto}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted">{d.referencias.fonte}</p>
          </section>
        )}

        <Link
          href={`/assistente?ref=${encodeURIComponent(d.leitura.rotulo)}`}
          className="flex items-center gap-3 rounded-2xl border-2 border-accent/40 bg-panel p-4 hover:border-accent"
        >
          <KnoxAvatar mood="pensando" size={56} />
          <span className="flex-1">
            <span className="block font-serif text-lg font-extrabold tracking-tight">Tirar dúvida com o Knox</span>
            <span className="block text-sm text-muted">Pergunte sobre {d.leitura.rotulo}: original, contexto, comentários e confissões.</span>
          </span>
          <span aria-hidden>→</span>
        </Link>
        <DoneButton date={d.date} dates={dates} />

        <nav className="flex items-stretch justify-between gap-2 text-sm">
          {prev ? (
            <Link href={`/estudo-do-dia/${prev.date}`} className="flex-1 rounded-xl border border-line bg-panel p-3 hover:border-accent">
              <span className="block text-xs text-muted">← {fmtShort(prev.date)}</span>
              {prev.titulo}
            </Link>
          ) : (
            <span className="flex-1" />
          )}
          <Link href="/estudo-do-dia/lista" className="flex items-center rounded-xl border border-line bg-panel px-3 hover:border-accent">
            Todos
          </Link>
          {next ? (
            <Link href={`/estudo-do-dia/${next.date}`} className="flex-1 rounded-xl border border-line bg-panel p-3 text-right hover:border-accent">
              <span className="block text-xs text-muted">{fmtShort(next.date)} →</span>
              {next.titulo}
            </Link>
          ) : (
            <span className="flex-1" />
          )}
        </nav>
      </div>
    </main>
  );
}
