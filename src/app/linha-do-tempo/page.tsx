import type { Metadata } from "next";
import { FullTimeline } from "@/components/meta/FullTimeline";

export const metadata: Metadata = { title: "Linha do tempo bíblica" };

export default function Page() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-serif text-3xl font-semibold">Linha do tempo bíblica</h1>
      <p className="mb-4 mt-1 text-muted">
        501 eventos em 11 eras (descrições dos eventos em inglês, como vêm do Theographic). Anos pela cronologia de James Ussher (1650), reformado irlandês, conforme os dados do Theographic; datas antigas
        são aproximadas e há cronologias alternativas (p.ex. êxodo c. 1446 a.C.; reis segundo E. Thiele) indicadas nas introduções dos livros.
      </p>
      <FullTimeline />
    </main>
  );
}
