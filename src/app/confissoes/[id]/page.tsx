import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { readConfDoc, readConfDocs } from "@/lib/server-data";
import { osisToLabel, passageHref } from "@/lib/books";

// todas as páginas são geradas no build (leem public/data do disco); nada é renderizado sob demanda
export const dynamicParams = false;

export function generateStaticParams() {
  return readConfDocs().map((d) => ({ id: d.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const d = readConfDoc(id);
  return d ? { title: d.title } : {};
}

function ProofRefs({ refs }: { refs: string[] }) {
  return (
    <>
      {refs.map((r, i) => {
        const { label, passage } = osisToLabel(r);
        return (
          <span key={r}>
            {passage ? (
              <Link href={passageHref(passage)} className="text-accent hover:underline">
                {label}
              </Link>
            ) : (
              label
            )}
            {i < refs.length - 1 ? "; " : ""}
          </span>
        );
      })}
    </>
  );
}

// "1 Cor. 10:31; Rom. 11:36" -> links quando possível (apenas exibição)
function proofsTextToLinks(t: string) {
  return t;
}

export default async function ConfDocPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = readConfDoc(id);
  if (!d) notFound();
  const showTitles = d.sections.map((s, i) => !!s.title && s.title !== d.sections[i - 1]?.title);
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <p className="text-sm text-muted">
        <Link href="/confissoes" className="hover:underline">
          Confissões
        </Link>{" "}
        · {d.tradition}
      </p>
      <h1 className="font-serif text-3xl font-semibold">{d.title}</h1>
      <p className="text-muted">
        <i>{d.en}</i> · {d.year}
        {d.authors?.length ? ` · ${d.authors.join(", ")}` : ""}
      </p>
      <p className="mt-1 text-xs text-muted">
        Texto em inglês: {d.attribution || "domínio público"}
        {d.source && (
          <>
            {" "}
            ·{" "}
            <a href={d.source} className="underline" target="_blank" rel="noreferrer">
              fonte
            </a>
          </>
        )}{" "}
        · dados: Creeds.json (NonlinearFruit)
      </p>
      {d.proofsSource && <p className="mt-1 text-xs text-muted">{d.proofsSource}</p>}
      {d.id === "cd" && (
        <p className="mt-1 text-xs text-muted">
          Os Cânones de Dort não têm textos-prova marginais nas edições abertas consultadas (Schaff, Creeds of Christendom III, 1882); só
          estão ligadas as passagens citadas no próprio texto.
        </p>
      )}
      <div className="mt-6 space-y-4">
        {d.sections.map((s, i) => {
          const showTitle = showTitles[i];
          return (
            <section key={s.k} id={`s-${s.k}`} className="scroll-mt-20">
              {showTitle && !s.q && <h2 className="mb-1 mt-6 font-serif text-xl font-semibold">{s.title}</h2>}
              <div className="rounded-lg border border-line bg-panel p-3">
                <div className="mb-1 text-xs font-semibold text-accent">
                  {d.abbr} {s.label}
                </div>
                {s.q ? (
                  <div className="font-reading">
                    <p className="font-semibold">{s.q}</p>
                    <p>{s.a}</p>
                  </div>
                ) : (
                  <p className="font-reading whitespace-pre-line">{s.text}</p>
                )}
                {s.proofs && s.proofs.length > 0 && (
                  <div className="mt-2 border-t border-line pt-2 text-xs text-muted">
                    {[...s.proofs]
                      .sort((a, b) => a.id - b.id)
                      .map((p) => (
                        <p key={p.id}>
                          <b>[{p.id}]</b> <ProofRefs refs={p.refs} />
                        </p>
                      ))}
                  </div>
                )}
                {s.proofsText && <p className="mt-2 border-t border-line pt-2 text-xs text-muted">Textos-prova: {proofsTextToLinks(s.proofsText)}</p>}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
