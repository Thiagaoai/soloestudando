import Link from "next/link";
import { notFound } from "next/navigation";
import fs from "node:fs";
import path from "node:path";
import type { LibWork } from "@/lib/data";

const DATA = path.join(process.cwd(), "public/data/lib");
const works = (): LibWork[] => JSON.parse(fs.readFileSync(path.join(DATA, "works.json"), "utf8"));
// todas as páginas são geradas no build (leem public/data do disco); nada é renderizado sob demanda
export const dynamicParams = false;

export function generateStaticParams() {
  return works().map((w) => ({ obra: w.id }));
}

export default async function Obra({ params }: { params: Promise<{ obra: string }> }) {
  const { obra } = await params;
  const w = works().find((x) => x.id === obra);
  if (!w) notFound();
  const toc: string[] = JSON.parse(fs.readFileSync(path.join(DATA, w.id, "toc.json"), "utf8"));
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <p className="text-sm text-muted"><Link href="/biblioteca" className="hover:underline">Biblioteca</Link> · {w.trad}</p>
      <h1 className="font-serif text-3xl font-semibold">{w.title}</h1>
      <p className="text-muted">{w.author} ({w.life}) · <i>{w.en}</i> · {w.year}</p>
      <p className="mt-1 text-xs text-muted">
        Texto de domínio público via <a className="underline" href={w.url} target="_blank" rel="noreferrer">Christian Classics Ethereal Library</a> (uso pessoal e educacional). {w.cites.toLocaleString("pt-BR")} citações bíblicas indexadas.
      </p>
      <ol className="mt-6 space-y-1">
        {toc.map((t, i) => (
          <li key={i}>
            <Link href={`/biblioteca/${w.id}/${i}`} className="block rounded px-2 py-1 text-sm hover:bg-accent-soft">
              <span className="mr-2 text-xs text-muted">{i + 1}.</span>{t}
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
