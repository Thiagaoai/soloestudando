import Link from "next/link";
import Image from "next/image";
import { HOME_IMAGEM } from "@/lib/images";
import { TodayStudy } from "@/components/home/TodayStudy";
import { ResourceExplorer } from "@/components/home/ResourceExplorer";
import { BOOK_CONTEXT } from "@/data/context";
import { devResumos } from "@/lib/devocional-resumo";
import confDocs from "../../public/data/conf/docs.json";

// número real de documentos confessionais (lido do índice no build)
const CONF_COUNT = (confDocs as unknown[]).length;

const MORE = [
  { href: "/assistente", t: "Perguntar ao Knox" },
  { href: "/biblioteca", t: "Biblioteca" },
  { href: "/livros", t: "Os 66 livros" },
  { href: "/temas", t: "Temas" },
  { href: "/confissoes", t: `${CONF_COUNT} confissões e catecismos` },
  { href: "/planos", t: "Planos de leitura" },
  { href: "/lugares", t: "Lugares e mapa" },
  { href: "/pessoas", t: "Pessoas" },
  { href: "/linha-do-tempo", t: "Cronologia" },
  { href: "/estudo-do-dia/lista", t: "Todos os estudos do dia" },
  { href: "/fontes", t: "Fontes e licenças" },
];

export default function Home() {
  const rom = BOOK_CONTEXT.Rom;
  const estudos = devResumos();
  return (
    <main className="mx-auto max-w-3xl px-5 pb-16 sm:px-8">
      <section aria-label="Estudo do dia" className="pt-12 sm:pt-20 lg:pt-24">
        <TodayStudy list={estudos} />
      </section>

      <details id="recursos" className="mt-12 scroll-mt-20 border-t border-line sm:mt-20">
        <summary className="w-fit cursor-pointer py-4 text-sm font-semibold text-accent marker:text-accent hover:underline">
          Recursos de estudo
        </summary>
        <ResourceExplorer rom={{ autor: rom.autor, data: rom.data, destinatarios: rom.destinatarios, cenario: rom.cenario }} />
        <nav aria-label="Outras páginas" className="mt-8">
          <h2 className="text-base font-semibold">Outras páginas</h2>
          <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
            {MORE.map((m) => (
              <li key={m.href}>
                <Link href={m.href} className="inline-flex min-h-10 items-center text-sm text-accent hover:underline">
                  {m.t}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <details className="mt-6 border-t border-line">
          <summary className="w-fit cursor-pointer py-3 text-sm text-muted hover:text-accent">Pintura de Rembrandt</summary>
          <figure className="grid max-w-lg grid-cols-[5.5rem_1fr] items-center gap-4">
            <Image src={HOME_IMAGEM.small} alt={HOME_IMAGEM.titulo} width={HOME_IMAGEM.largura} height={HOME_IMAGEM.altura} unoptimized className="h-auto w-full rounded-sm" />
            <figcaption className="text-sm leading-relaxed text-muted">
              <cite className="text-ink">{HOME_IMAGEM.titulo}</cite>. {HOME_IMAGEM.autor}, {HOME_IMAGEM.ano}. {HOME_IMAGEM.acervo}.{" "}
              <a href={HOME_IMAGEM.fonte} className="text-accent underline underline-offset-2" target="_blank" rel="noopener noreferrer">
                {HOME_IMAGEM.licenca}
              </a>
            </figcaption>
          </figure>
        </details>
      </details>
    </main>
  );
}
