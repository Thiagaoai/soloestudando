import Link from "next/link";
import { PassageSearch } from "@/components/PassageSearch";
import { AskCard } from "@/components/AskCard";
import { IconSunrise } from "@/components/Icons";
import confDocs from "../../public/data/conf/docs.json";

const EXAMPLES = [
  { label: "João 3:16", href: "/estudo/joao/3?v=16" },
  { label: "Romanos 8:28-30", href: "/estudo/romanos/8?v=28-30" },
  { label: "Gênesis 22", href: "/estudo/genesis/22" },
  { label: "Efésios 2:8-10", href: "/estudo/efesios/2?v=8-10" },
  { label: "Isaías 53", href: "/estudo/isaias/53" },
  { label: "Salmo 23", href: "/estudo/salmos/23" },
  { label: "Hebreus 7:25", href: "/estudo/hebreus/7?v=25" },
  { label: "Habacuque 2:4", href: "/estudo/habacuque/2?v=4" },
];

// número real de documentos confessionais (lido do índice no build)
const CONF_COUNT = (confDocs as unknown[]).length;

const FEATURES = [
  { t: "Texto original", d: "Hebraico (Códice de Leningrado) e grego (NA28 e Textus Receptus) palavra por palavra, com interlinear." },
  { t: "Estudo de palavras", d: "Lema, transliteração, Strong, morfologia explicada em português, Abbott-Smith e Strong, e todas as ocorrências por livro." },
  { t: "Contexto histórico", d: "Autor, data, destinatários, cenário político e cultural dos 66 livros e de episódios notáveis." },
  { t: "Leitura reformada", d: "Calvino, Matthew Henry, John Gill, Keil-Delitzsch e as notas de Genebra; e as confissões que citam o texto." },
  { t: "Confissões", d: `Westminster, Heidelberg, Belga, Dort, Batista de 1689 e mais ${CONF_COUNT - 5} documentos (${CONF_COUNT} ao todo), ligados aos versículos citados.` },
  { t: "Notas e referências", d: "Suas notas por passagem (no navegador ou sincronizadas) e referências cruzadas do TSK/OpenBible." },
  { t: "Septuaginta e variantes", d: "LXX alinhada ao hebraico e diferenças entre o Textus Receptus e o texto crítico em cada versículo." },
  { t: "Mapas, cronologia e pessoas", d: "Lugares no mapa, a época de cada capítulo e 3.068 pessoas com genealogia e todas as aparições." },
  { t: "Biblioteca reformada", d: "Institutas de Calvino, Owen, Watson, Bunyan, Edwards, Gill, Hodge, Spurgeon e mais — com quem cita cada versículo." },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:py-16">
      <div className="text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-accent">Tolle, lege · toma e lê</p>
        <h1 className="mt-4 font-serif text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
          solo <span className="bg-gradient-to-r from-ember to-[#f7a440] bg-clip-text text-transparent">estudando</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-lg text-muted">
          Estude qualquer passagem na raiz: o que o texto original diz, o que as palavras significam, o que aconteceu na história e como a
          tradição reformada o lê.
        </p>
      </div>
      <Link
        href="/estudo-do-dia"
        className="mx-auto mt-8 flex max-w-2xl items-center gap-4 rounded-3xl bg-gradient-to-br from-navy via-[#22324f] to-[#3a2232] p-4 text-[#fbf7f2] shadow-[0_10px_30px_rgba(22,34,58,0.25)] transition hover:opacity-95 sm:p-5"
      >
        <IconSunrise className="h-10 w-10 shrink-0 text-[#f7a440]" />
        <span className="flex-1 text-left">
          <span className="block font-serif text-2xl font-extrabold tracking-tight">Estudo do dia</span>
          <span className="block text-sm opacity-90">Cerca de 20 minutos: passagem, original, contexto, tradição reformada e devocional.</span>
        </span>
        <span className="text-2xl" aria-hidden>
          →
        </span>
      </Link>
      <AskCard />
      <div className="mx-auto mt-6 max-w-2xl">
        <PassageSearch autoFocus />
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {EXAMPLES.map((e) => (
            <Link key={e.href} href={e.href} className="rounded-full border border-line bg-panel px-3 py-1 text-sm hover:border-accent hover:text-accent">
              {e.label}
            </Link>
          ))}
        </div>
      </div>
      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.t} className="rounded-2xl border border-line bg-panel p-5 transition hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(22,34,58,0.08)]">
            <h2 className="font-serif text-xl font-extrabold tracking-tight text-ink">{f.t}</h2>
            <p className="mt-1 text-sm text-muted">{f.d}</p>
          </div>
        ))}
      </div>
      <p className="mt-10 text-center text-sm text-muted">
        <Link href="/livros" className="text-accent hover:underline">
          Navegar pelos 66 livros
        </Link>{" "}
        ·{" "}
        <Link href="/temas" className="text-accent hover:underline">
          Temas da teologia reformada
        </Link>{" "}
        ·{" "}
        <Link href="/confissoes" className="text-accent hover:underline">
          Confissões e catecismos
        </Link>{" "}
        ·{" "}
        <Link href="/fontes" className="text-accent hover:underline">
          Fontes e licenças
        </Link>
      </p>
    </main>
  );
}
