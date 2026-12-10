import Link from "next/link";
import { ReviewBadge } from "@/components/ReviewBadge";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { TOPICS } from "@/data/topics";
import { TopicPassages } from "@/components/TopicPassages";
import { readConfDoc } from "@/lib/server-data";
import fs from "node:fs";
import path from "node:path";
import type { LibWork } from "@/lib/data";

// todas as páginas são geradas no build (leem public/data do disco); nada é renderizado sob demanda
export const dynamicParams = false;

export function generateStaticParams() {
  return TOPICS.map((t) => ({ id: t.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const t = TOPICS.find((x) => x.id === id);
  return t ? { title: t.titulo } : {};
}

export default async function Tema({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = TOPICS.find((x) => x.id === id);
  if (!t) notFound();
  const works: LibWork[] = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public/data/lib/works.json"), "utf8"));
  const conf = t.confissoes
    .map(([d, k]) => {
      const doc = readConfDoc(d);
      const s = doc?.sections.find((x) => x.k === k);
      return doc && s ? { doc, s } : null;
    })
    .filter(Boolean) as { doc: NonNullable<ReturnType<typeof readConfDoc>>; s: NonNullable<ReturnType<typeof readConfDoc>>["sections"][number] }[];
  const idx = TOPICS.findIndex((x) => x.id === id);
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <p className="text-sm text-muted"><Link href="/temas" className="hover:underline">Temas</Link> · {t.grupo}</p>
      <h1 className="font-serif text-3xl font-semibold">{t.titulo}</h1>
      <ReviewBadge className="mt-1" />
      <p className="mt-3 font-reading">{t.resumo}</p>
      <h2 className="mb-2 mt-8 font-serif text-xl font-semibold">Passagens-chave</h2>
      <TopicPassages passagens={t.passagens} />
      {conf.length > 0 && (
        <>
          <h2 className="mb-2 mt-8 font-serif text-xl font-semibold">Nas confissões</h2>
          <div className="space-y-2">
            {conf.map(({ doc, s }) => (
              <div key={doc.id + s.k} className="rounded-lg border border-line bg-panel p-3">
                <Link href={`/confissoes/${doc.id}#s-${encodeURIComponent(s.k)}`} className="text-xs font-semibold text-accent hover:underline">
                  {doc.title} — {s.label}{s.title ? ` · ${s.title}` : ""}
                </Link>
                {s.q ? (
                  <p className="font-reading !text-[0.95rem]"><b>{s.q}</b> {s.a?.replace(/\[\d+\]/g, "")}</p>
                ) : (
                  <p className="font-reading !text-[0.95rem]">{s.text?.replace(/\[\d+\]/g, "")}</p>
                )}
              </div>
            ))}
          </div>
        </>
      )}
      {t.leitura && (
        <>
          <h2 className="mb-2 mt-8 font-serif text-xl font-semibold">Para ler na biblioteca</h2>
          <ul className="space-y-1 text-sm">
            {t.leitura.map((wid) => {
              const w = works.find((x) => x.id === wid);
              return w ? (
                <li key={wid}><Link href={`/biblioteca/${wid}`} className="text-accent hover:underline">{w.author} — {w.title}</Link> <span className="text-xs text-muted">({w.year})</span></li>
              ) : null;
            })}
          </ul>
        </>
      )}
      <div className="mt-10 flex justify-between border-t border-line pt-3 text-sm">
        {idx > 0 ? <Link className="text-accent hover:underline" href={`/temas/${TOPICS[idx - 1].id}`}>‹ {TOPICS[idx - 1].titulo}</Link> : <span />}
        {idx < TOPICS.length - 1 ? <Link className="text-accent hover:underline" href={`/temas/${TOPICS[idx + 1].id}`}>{TOPICS[idx + 1].titulo} ›</Link> : <span />}
      </div>
    </main>
  );
}
