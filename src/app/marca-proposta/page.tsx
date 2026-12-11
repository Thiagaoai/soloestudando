// Página de PROPOSTA (só local, na branch proposta-marca): opções de logo e o mascote do Knox.
import { Bricolage_Grotesque } from "next/font/google";

const brico = Bricolage_Grotesque({ subsets: ["latin"], weight: ["400", "600", "800"] });

const LOGOS = [
  { id: "a", nome: "A · Sarça no livro", ideia: "A chama que não se consome (lema da igreja escocesa: Nec tamen consumebatur) sobre um livro aberto." },
  { id: "b", nome: "B · Monograma S", ideia: "Um S feito de páginas que viram, com a fita marcadora: estudo diário." },
  { id: "c", nome: "C · Balão e livro", ideia: "Estudar e perguntar: o livro aberto dentro de um balão de conversa (liga com o Knox)." },
];

function Wordmark({ id, dark }: { id: string; dark?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <img src={`/brand/logo-${id}.svg`} alt="" className="h-12 w-12" />
      <span className={`${brico.className} text-[1.7rem] leading-none tracking-tight ${dark ? "text-[#F3EEE6]" : "text-[#16223A]"}`}>
        <b className="font-extrabold">solo</b> <span className="font-normal">estudando</span>
      </span>
    </div>
  );
}

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl space-y-10 px-4 py-8">
      <h1 className={`${brico.className} text-4xl font-extrabold text-[#16223A]`}>Solo Estudando · proposta de marca</h1>
      <section className="grid gap-4 md:grid-cols-3">
        {LOGOS.map((l) => (
          <div key={l.id} className="overflow-hidden rounded-2xl border border-[#E6E1D8]">
            <div className="space-y-5 bg-[#FBF7F2] p-5">
              <Wordmark id={l.id} />
              <div className="flex items-end gap-4">
                <img src={`/brand/logo-${l.id}.svg`} alt="" className="h-[90px] w-[90px] rounded-[20px] shadow" />
                <img src={`/brand/logo-${l.id}.svg`} alt="" className="h-8 w-8" />
                <img src={`/brand/logo-${l.id}.svg`} alt="" className="h-4 w-4" />
              </div>
            </div>
            <div className="bg-[#0F1420] p-5">
              <Wordmark id={l.id} dark />
            </div>
            <div className="p-4 text-sm">
              <b>{l.nome}</b>
              <p className="text-[#5D6878]">{l.ideia}</p>
            </div>
          </div>
        ))}
      </section>
      <section>
        <h2 className={`${brico.className} text-2xl font-extrabold text-[#16223A]`}>Knox · mascote do assistente</h2>
        <p className="text-sm text-[#5D6878]">Personagem original e estilizado, inspirado num reformador escocês do séc. XVI (barrete, barba, toga com faixas, livro). Não é retrato de John Knox.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            ["saudacao", "Saudação (card da home, início da conversa)"],
            ["pensando", "Pensando (enquanto lê as fontes)"],
            ["respondendo", "Respondendo (na resposta)"],
          ].map(([k, t]) => (
            <figure key={k} className="rounded-2xl border border-[#E6E1D8] bg-[#FBF7F2] p-4 text-center">
              <img src={`/brand/knox-${k}.svg`} alt="" className="mx-auto h-48 w-48" />
              <figcaption className="mt-2 text-sm text-[#16223A]">{t}</figcaption>
              <div className="mt-3 flex items-center justify-center gap-3">
                <img src={`/brand/knox-${k}.svg`} alt="" className="h-10 w-10 rounded-full bg-white ring-2 ring-[#E2552B]" />
                <img src={`/brand/knox-${k}.svg`} alt="" className="h-6 w-6 rounded-full bg-white" />
                <span className="rounded-full bg-[#0F1420] p-1"><img src={`/brand/knox-${k}.svg`} alt="" className="h-10 w-10" /></span>
              </div>
            </figure>
          ))}
        </div>
      </section>
    </main>
  );
}
