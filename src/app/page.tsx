import Link from "next/link";
import { PassageSearch } from "@/components/PassageSearch";
import { KnoxAvatar } from "@/components/Brand";
import { Illustration } from "@/components/Illustration";
import { StartHere } from "@/components/home/StartHere";
import { ResourceExplorer } from "@/components/home/ResourceExplorer";
import { BOOK_CONTEXT } from "@/data/context";
import confDocs from "../../public/data/conf/docs.json";

const EXAMPLES = [
  { label: "João 3:16", href: "/estudo/joao/3?v=16" },
  { label: "Romanos 8:28", href: "/estudo/romanos/8?v=28" },
  { label: "Salmo 23", href: "/estudo/salmos/23" },
  { label: "Isaías 53", href: "/estudo/isaias/53" },
  { label: "Efésios 2:8-10", href: "/estudo/efesios/2?v=8-10" },
];

// número real de documentos confessionais (lido do índice no build)
const CONF_COUNT = (confDocs as unknown[]).length;

const MORE = [
  { href: "/livros", t: "66 livros", d: "introdução e capítulos" },
  { href: "/temas", t: "Temas", d: "doutrinas reformadas" },
  { href: "/confissoes", t: `${CONF_COUNT} confissões`, d: "e catecismos, com busca" },
  { href: "/biblioteca", t: "Biblioteca", d: "obras integrais" },
  { href: "/planos", t: "Planos de leitura", d: "a Bíblia em 1 ano e outros" },
  { href: "/lugares", t: "Lugares e mapa", d: "geografia bíblica" },
  { href: "/pessoas", t: "Pessoas", d: "quem é quem" },
  { href: "/linha-do-tempo", t: "Cronologia", d: "linha do tempo" },
];

export default function Home() {
  const rom = BOOK_CONTEXT.Rom;
  return (
    <main className="mx-auto max-w-5xl px-4 pb-12 pt-6 sm:pt-10">
      {/* herói: marca, uma frase e a busca; ilustração com o Knox ao lado */}
      <section className="relative overflow-hidden rounded-[2rem] bg-navy text-[#fbf7f2] shadow-[0_14px_40px_rgba(22,34,58,0.28)]">
        <Illustration k="home-hero" className="absolute inset-0 h-full w-full" decorative />
        <span className="absolute inset-0 bg-gradient-to-b from-[#0e1626]/60 via-[#0e1626]/80 to-[#0e1626]/95 sm:hidden" aria-hidden />
        <span className="absolute inset-0 hidden bg-gradient-to-r from-[#0e1626] via-[#0e1626]/70 to-[#0e1626]/10 sm:block" aria-hidden />
        <div className="relative grid gap-4 p-5 sm:p-9 md:grid-cols-[1fr_auto] md:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f7a440]">Tolle, lege · toma e lê</p>
            <h1 className="mt-2 font-serif text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
              Solo <span className="bg-gradient-to-r from-[#ff7a4a] to-[#f7a440] bg-clip-text text-transparent">Estudando</span>
            </h1>
            <p className="mt-3 text-lg leading-snug opacity-95">A Bíblia na raiz: o original, as palavras, a história e a leitura reformada — em português.</p>
            <div className="mt-5 text-ink">
              <PassageSearch />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5 text-sm">
              <span className="py-1 pr-1 opacity-80">Experimente:</span>
              {EXAMPLES.map((e) => (
                <Link key={e.href} href={e.href} className="rounded-full bg-white/12 px-3 py-1 ring-1 ring-white/20 hover:bg-white/20">
                  {e.label}
                </Link>
              ))}
            </div>
          </div>
          <Link href="/assistente" className="hidden flex-col items-center gap-2 self-center md:flex" aria-label="Conversar com o Knox">
            <span className="relative rounded-2xl rounded-br-sm bg-white px-3 py-2 text-sm font-medium text-ink shadow-lg">Posso ajudar no estudo?</span>
            <KnoxAvatar mood="saudacao" size={132} animate className="shadow-xl" />
          </Link>
        </div>
      </section>

      <StartHere />

      <ResourceExplorer rom={{ autor: rom.autor, data: rom.data, destinatarios: rom.destinatarios, cenario: rom.cenario }} />

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-extrabold tracking-tight">Explore mais</h2>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {MORE.map((m) => (
            <li key={m.href}>
              <Link href={m.href} className="block h-full rounded-2xl border border-line bg-panel px-3 py-2.5 hover:border-accent">
                <span className="block font-semibold">{m.t}</span>
                <span className="block text-xs text-muted">{m.d}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center text-sm text-muted">
          <Link href="/fontes" className="text-accent hover:underline">
            Fontes e licenças
          </Link>{" "}
          · tudo o que o app mostra tem a fonte indicada.
        </p>
      </section>
    </main>
  );
}
