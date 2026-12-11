import Link from "next/link";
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
    <main className="pb-16">
      {/* abertura: a passagem do Estudo do dia e um botão; ao lado, uma pintura de domínio público */}
      <section aria-label="Estudo do dia" className="mx-auto max-w-5xl px-5 pt-10 sm:px-8 sm:pt-16">
        <div className="grid items-center gap-10 md:grid-cols-[1fr_20rem] lg:grid-cols-[1fr_24rem] lg:gap-16">
          <div>
            <TodayStudy list={estudos} />
          </div>
          <figure className="hidden md:block">
            <img src={HOME_IMAGEM.src} alt={`${HOME_IMAGEM.titulo}, de ${HOME_IMAGEM.autor} (${HOME_IMAGEM.ano})`} width={HOME_IMAGEM.largura} height={HOME_IMAGEM.altura} className="h-auto w-full rounded-sm" fetchPriority="high" />
            <figcaption className="mt-2 text-xs leading-snug text-muted">
              {HOME_IMAGEM.autor}, <i>{HOME_IMAGEM.titulo}</i>, {HOME_IMAGEM.ano}. {HOME_IMAGEM.acervo}.{" "}
              <a href={HOME_IMAGEM.fonte} className="underline underline-offset-2" target="_blank" rel="noopener noreferrer">
                {HOME_IMAGEM.licenca}
              </a>
              .
            </figcaption>
          </figure>
        </div>
      </section>

      <div className="mx-auto mt-20 max-w-3xl px-5 sm:mt-28 sm:px-8">
        <ResourceExplorer rom={{ autor: rom.autor, data: rom.data, destinatarios: rom.destinatarios, cenario: rom.cenario }} />
        <nav aria-label="Mais" className="mt-16 text-[15px] leading-8 text-muted">
          {MORE.map((m, i) => (
            <span key={m.href}>
              {i > 0 && <span aria-hidden> · </span>}
              <Link href={m.href} className="hover:text-accent">
                {m.t}
              </Link>
            </span>
          ))}
        </nav>
      </div>
    </main>
  );
}
